#!/usr/bin/env node

/**
 * ask_codex.js
 * 
 * Orchestrates querying OpenAI Codex via the macOS ChatGPT desktop app.
 * Features:
 *   - Product & project chat memory (chats.json)
 *   - Automatic new chat creation for new products/topics (Cmd+N)
 *   - Automatic chat reuse for returning products/topics (preserves full context)
 *   - Auto-detection of product from --file paths, prompt keywords, CWD, or ChatGPT title
 *   - Structured logging to history/ and chat registry tracking
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SCRIPT_DIR = __dirname;
const MAC_CHATGPT_BIN = path.join(SCRIPT_DIR, 'mac_chatgpt');
const HISTORY_DIR = path.resolve(SCRIPT_DIR, '..', 'history');
const CHATS_REGISTRY_FILE = path.resolve(SCRIPT_DIR, '..', 'chats.json');

// Ensure history dir exists
if (!fs.existsSync(HISTORY_DIR)) {
  fs.mkdirSync(HISTORY_DIR, { recursive: true });
}

const CODEX_SESSION_INDEX = path.join(process.env.HOME || '/Users/admin', '.codex', 'session_index.jsonl');

// Sync recent external threads from Codex Desktop app (~/.codex/session_index.jsonl)
function syncCodexSessions(registry) {
  if (!fs.existsSync(CODEX_SESSION_INDEX)) return;
  try {
    const content = fs.readFileSync(CODEX_SESSION_INDEX, 'utf8');
    const lines = content.trim().split('\n').filter(Boolean);
    const existingChatTitles = new Set();
    for (const p of Object.values(registry.products || {})) {
      if (p.chatTitle) existingChatTitles.add(p.chatTitle.toLowerCase());
      if (Array.isArray(p.relatedSessionIds)) {
        p.relatedSessionIds.forEach(id => existingChatTitles.add(id.toLowerCase()));
      }
    }

    let modified = false;
    for (const line of lines) {
      try {
        const session = JSON.parse(line);
        const title = (session.thread_name || '').trim();
        if (!title || existingChatTitles.has(title.toLowerCase()) || existingChatTitles.has(session.id.toLowerCase())) continue;

        const slug = title.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 40);
        if (!registry.products[slug]) {
          registry.products[slug] = {
            product: slug,
            sessionId: session.id,
            chatTitle: title,
            summary: `Discovered Codex session: "${title}"`,
            keywords: title.toLowerCase().split(/\s+/).filter(w => w.length > 2),
            firstAsked: session.updated_at || new Date().toISOString(),
            lastAsked: session.updated_at || new Date().toISOString(),
            turnCount: 1,
            historyFiles: [],
            associatedFiles: []
          };
          existingChatTitles.add(title.toLowerCase());
          modified = true;
        }
      } catch (_) {}
    }
    if (modified) {
      saveRegistry(registry);
    }
  } catch (_) {}
}

// Load persistent chat registry
function loadRegistry() {
  let registry;
  if (!fs.existsSync(CHATS_REGISTRY_FILE)) {
    registry = {
      activeProduct: null,
      products: {}
    };
    fs.writeFileSync(CHATS_REGISTRY_FILE, JSON.stringify(registry, null, 2), 'utf8');
  } else {
    try {
      const data = fs.readFileSync(CHATS_REGISTRY_FILE, 'utf8');
      registry = JSON.parse(data);
    } catch (err) {
      console.error('Warning: Failed to parse chats.json, creating clean registry:', err.message);
      registry = { activeProduct: null, products: {} };
    }
  }

  // Live sync with Codex Desktop sessions
  syncCodexSessions(registry);
  return registry;
}

// Save persistent chat registry
function saveRegistry(registry) {
  try {
    fs.writeFileSync(CHATS_REGISTRY_FILE, JSON.stringify(registry, null, 2), 'utf8');
  } catch (err) {
    console.error('Warning: Failed to save chats.json:', err.message);
  }
}

// Inspect current ChatGPT window title via native runner
function getActiveChatTitle() {
  if (!fs.existsSync(MAC_CHATGPT_BIN)) return null;
  try {
    const out = execFileSync(MAC_CHATGPT_BIN, ['title'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const res = JSON.parse(out.trim());
    return res.success && res.title ? res.title.trim() : null;
  } catch (_) {
    return null;
  }
}

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    prompt: '',
    error: '',
    files: [],
    context: '',
    product: '',
    forceNewChat: false,
    forceSameChat: false,
    listChats: false,
    timeout: 90
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--prompt' || arg === '-p') {
      options.prompt = args[++i];
    } else if (arg === '--error' || arg === '-e') {
      options.error = args[++i];
    } else if (arg === '--file' || arg === '-f') {
      options.files.push(args[++i]);
    } else if (arg === '--context' || arg === '-c') {
      options.context = args[++i];
    } else if (arg === '--product' || arg === '-P' || arg === '--topic') {
      options.product = args[++i];
    } else if (arg === '--new' || arg === '--new-chat') {
      options.forceNewChat = true;
    } else if (arg === '--continue' || arg === '--same' || arg === '--same-chat') {
      options.forceSameChat = true;
    } else if (arg === '--list-chats' || arg === '--status' || arg === '--history') {
      options.listChats = true;
    } else if (arg === '--timeout' || arg === '-t') {
      options.timeout = parseInt(args[++i], 10) || 90;
    } else if (!options.prompt && !arg.startsWith('-')) {
      options.prompt = arg;
    }
  }

  return options;
}

// Keyword scoring algorithm for registered products
function scoreProductMatch(text, prodKey, prodData) {
  const t = text.toLowerCase();
  let score = 0;

  // Exact product key or spaced key match (+10)
  const spacedKey = prodKey.replace(/[-_]+/g, ' ').toLowerCase();
  if (t.includes(spacedKey) || t.includes(prodKey.toLowerCase())) {
    score += 10;
  }

  // Chat title exact match (+8)
  if (prodData.chatTitle && t.includes(prodData.chatTitle.toLowerCase())) {
    score += 8;
  }

  // Keywords (+3 each)
  const keywords = prodData.keywords || [];
  for (const kw of keywords) {
    if (t.includes(kw.toLowerCase())) {
      score += 3;
    }
  }

  // Product key individual words (e.g. "illustrator", "whatsapp", "puppet")
  const keyWords = prodKey.split(/[-_]+/).filter(w => w.length > 2);
  for (const kw of keyWords) {
    if (t.includes(kw.toLowerCase())) {
      score += 2;
    }
  }

  // Associated files
  if (Array.isArray(prodData.associatedFiles)) {
    for (const f of prodData.associatedFiles) {
      const base = path.basename(f).toLowerCase();
      if (t.includes(base)) {
        score += 5;
      }
    }
  }

  return score;
}

// Intelligent Product Resolution
function resolveProduct(options, registry) {
  // 1. Explicit --product flag
  if (options.product && options.product.trim()) {
    const p = options.product.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
    return {
      product: p,
      isNew: !registry.products[p]
    };
  }

  // 2. Check attached file paths
  for (const filePath of options.files) {
    const skillMatch = filePath.match(/\/skills\/([^\/]+)/);
    if (skillMatch && skillMatch[1] && skillMatch[1] !== 'ask-codex') {
      const name = skillMatch[1].toLowerCase();
      return {
        product: name,
        isNew: !registry.products[name]
      };
    }
    const projectMatch = filePath.match(/\/(?:projects|repos|workspace|src)\/([^\/]+)/i);
    if (projectMatch && projectMatch[1]) {
      const name = projectMatch[1].toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
      return {
        product: name,
        isNew: !registry.products[name]
      };
    }
  }

  // 3. Match prompt and error text against known registered products and keywords
  const promptLower = `${options.prompt} ${options.error || ''}`.toLowerCase();
  let bestScore = 0;
  let bestProd = null;

  for (const [prodKey, prodData] of Object.entries(registry.products || {})) {
    const s = scoreProductMatch(promptLower, prodKey, prodData);
    if (s > bestScore) {
      bestScore = s;
      bestProd = prodKey;
    }
  }

  if (bestProd && bestScore >= 4) {
    return {
      product: bestProd,
      isNew: false
    };
  }

  // 4. Check Current Working Directory (CWD)
  const cwd = process.cwd();
  const cwdSkillMatch = cwd.match(/\/skills\/([^\/]+)/);
  if (cwdSkillMatch && cwdSkillMatch[1] && cwdSkillMatch[1] !== 'ask-codex') {
    const name = cwdSkillMatch[1].toLowerCase();
    return {
      product: name,
      isNew: !registry.products[name]
    };
  }
  const cwdBase = path.basename(cwd);
  if (cwdBase && !['deep', 'Desktop', 'Downloads', 'Documents'].includes(cwdBase)) {
    const cwdClean = cwdBase.toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
    if (registry.products && registry.products[cwdClean]) {
      return {
        product: cwdClean,
        isNew: false
      };
    }
  }

  // 5. Fallback for generic follow-up queries (e.g. "why does this fail?", "fix this error")
  const isGenericFollowUp = /\b(this|it|also|again|now|next|still|why|fix error|same error|update this|refactor this)\b/i.test(options.prompt);
  if (isGenericFollowUp && registry.activeProduct && registry.products && registry.products[registry.activeProduct]) {
    return {
      product: registry.activeProduct,
      isNew: false
    };
  }

  // 6. Otherwise, it is a BRAND NEW product!
  const words = options.prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(w => !['how', 'to', 'can', 'we', 'i', 'the', 'a', 'an', 'is', 'for', 'in', 'on', 'with', 'and', 'or', 'of', 'please', 'make', 'create', 'build', 'write'].includes(w))
    .slice(0, 3);

  const slug = words.length > 0 ? words.join('-') : 'new-project';
  return {
    product: slug,
    isNew: true
  };
}

function buildPrompt(options, product, isNewChat, chatTitle) {
  const parts = [];

  // Product Header
  parts.push(`### PRODUCT / PROJECT CONTEXT:\n- **Product**: \`${product}\`\n- **Chat Session**: ${isNewChat ? 'New Consultation Thread' : `Continuing Existing Product Chat ("${chatTitle || product}")`}`);

  // Goal / Question
  parts.push(`### TASK & QUESTION FOR CODEX:\n${options.prompt.trim()}`);

  // Error logs / Stack traces
  if (options.error && options.error.trim()) {
    parts.push(`### ERROR / RUNTIME OUTPUT:\n\`\`\`\n${options.error.trim()}\n\`\`\``);
  }

  // Additional Context
  if (options.context && options.context.trim()) {
    parts.push(`### ENVIRONMENT / SYSTEM CONTEXT:\n${options.context.trim()}`);
  }

  // Attached files
  for (const filePath of options.files) {
    if (fs.existsSync(filePath)) {
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        parts.push(`### FILE: ${path.basename(filePath)} (${filePath})\n\`\`\`\n${content}\n\`\`\``);
      } catch (err) {
        console.error(`Warning: Could not read file ${filePath}:`, err.message);
      }
    } else {
      console.error(`Warning: File not found: ${filePath}`);
    }
  }

  parts.push(`\nPlease provide a clear, concise, actionable diagnosis and the exact code solution/patch.`);
  return parts.join('\n\n');
}

function handleListChats(registry) {
  const products = Object.keys(registry.products || {});
  console.log('\n=== Codex Product Chat Memory ===\n');
  if (products.length === 0) {
    console.log('No product chats recorded yet in chats.json.\n');
    return;
  }

  console.log(`Active Product: ${registry.activeProduct || '(none)'}\n`);
  for (const key of products) {
    const p = registry.products[key];
    const isActive = key === registry.activeProduct ? ' [ACTIVE]' : '';
    console.log(`• Product: ${p.product}${isActive}`);
    console.log(`  Chat Title: "${p.chatTitle || '(Untitled)'}"`);
    console.log(`  Turns: ${p.turnCount || 1}`);
    console.log(`  First Asked: ${p.firstAsked || 'N/A'}`);
    console.log(`  Last Asked:  ${p.lastAsked || 'N/A'}`);
    if (p.associatedFiles && p.associatedFiles.length > 0) {
      console.log(`  Files: ${p.associatedFiles.map(f => path.basename(f)).join(', ')}`);
    }
    console.log('');
  }
}

function main() {
  const options = parseArgs();
  const registry = loadRegistry();

  if (options.listChats) {
    handleListChats(registry);
    process.exit(0);
  }

  if (!options.prompt) {
    console.error('Error: No prompt provided. Use --prompt "question..." or pass --list-chats to view history.');
    process.exit(1);
  }

  if (!fs.existsSync(MAC_CHATGPT_BIN)) {
    console.error(`Error: Native runner not found at ${MAC_CHATGPT_BIN}. Compile with: swiftc -O mac_chatgpt.swift -o mac_chatgpt`);
    process.exit(1);
  }

  // 1. Resolve product and new vs same chat
  const resolved = resolveProduct(options, registry);
  const product = resolved.product;
  const existingProduct = registry.products && registry.products[product];

  // 2. Decide: New chat vs. Same chat
  let isNewChat;
  if (options.forceNewChat) {
    isNewChat = true;
    process.stderr.write(`[ask-codex] --new specified: Starting a fresh chat for product "${product}"...\n`);
  } else if (options.forceSameChat) {
    isNewChat = false;
    process.stderr.write(`[ask-codex] --same specified: Continuing in current chat for product "${product}"...\n`);
  } else if (existingProduct && !resolved.isNew) {
    // Product was asked before -> REUSE THE SAME CHAT!
    isNewChat = false;
    const titleDisp = existingProduct.chatTitle ? ` ("${existingProduct.chatTitle}")` : '';
    process.stderr.write(`[ask-codex] Found existing product chat for "${product}"${titleDisp} (Turn ${existingProduct.turnCount + 1}). Continuing in SAME chat...\n`);
  } else {
    // Brand new product -> MAKE A NEW CHAT!
    isNewChat = true;
    process.stderr.write(`[ask-codex] New product detected: "${product}". Creating a NEW chat...\n`);
  }

  // 3. Inspect active window title
  const currentWinTitle = getActiveChatTitle();
  if (!isNewChat && existingProduct && existingProduct.chatTitle) {
    if (currentWinTitle && currentWinTitle !== existingProduct.chatTitle) {
      process.stderr.write(`[ask-codex] Note: Active ChatGPT window is "${currentWinTitle}". Product was previously recorded in "${existingProduct.chatTitle}". Continuing in active thread.\n`);
    }
  }

  // 4. Build prompt
  const fullPrompt = buildPrompt(options, product, isNewChat, existingProduct ? existingProduct.chatTitle : null);
  const tmpPromptFile = path.join('/tmp', `codex_prompt_${Date.now()}.txt`);
  fs.writeFileSync(tmpPromptFile, fullPrompt, 'utf8');

  try {
    process.stderr.write(`[ask-codex] Sending prompt (${fullPrompt.length} chars) to ChatGPT Codex (new_chat: ${isNewChat})...\n`);

    // Step 1: Send prompt
    execFileSync(MAC_CHATGPT_BIN, [
      'send',
      tmpPromptFile,
      isNewChat ? 'true' : 'false'
    ], { stdio: ['inherit', 'pipe', 'inherit'] });

    process.stderr.write(`[ask-codex] Waiting for Codex to generate and extract response (timeout: ${options.timeout}s)...\n`);

    // Step 2: Wait and extract
    const extractOutput = execFileSync(MAC_CHATGPT_BIN, [
      'extract',
      String(options.timeout)
    ], { encoding: 'utf8' });

    const result = JSON.parse(extractOutput);

    if (result.success && result.response) {
      // Save to history log
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const historyFile = path.join(HISTORY_DIR, `codex_${timestamp}.md`);
      const logContent = `# Codex Consultation: ${product} (${new Date().toLocaleString()})\n\n- **Product**: \`${product}\`\n- **Chat Title**: ${result.title || '(Untitled)'}\n- **Mode**: ${isNewChat ? 'New Chat' : 'Same Chat'}\n\n## Prompt\n${fullPrompt}\n\n## Response\n${result.response}\n`;
      fs.writeFileSync(historyFile, logContent, 'utf8');

      // Update registry
      const conversationTitle = result.title || (existingProduct ? existingProduct.chatTitle : product);
      if (!registry.products[product]) {
        registry.products[product] = {
          product,
          chatTitle: conversationTitle,
          summary: options.prompt.slice(0, 120) + (options.prompt.length > 120 ? '...' : ''),
          keywords: product.split(/[-_]+/),
          firstAsked: new Date().toISOString(),
          lastAsked: new Date().toISOString(),
          turnCount: 1,
          historyFiles: [historyFile],
          associatedFiles: options.files
        };
      } else {
        const prod = registry.products[product];
        if (result.title) prod.chatTitle = result.title;
        prod.lastAsked = new Date().toISOString();
        prod.turnCount = (prod.turnCount || 1) + 1;
        prod.historyFiles = prod.historyFiles || [];
        if (!prod.historyFiles.includes(historyFile)) {
          prod.historyFiles.push(historyFile);
        }
        prod.associatedFiles = Array.from(new Set([...(prod.associatedFiles || []), ...options.files]));
      }

      registry.activeProduct = product;
      saveRegistry(registry);

      // Output JSON to stdout for caller
      console.log(JSON.stringify({
        success: true,
        product: product,
        chat_title: conversationTitle,
        is_new_chat: isNewChat,
        turn_count: registry.products[product].turnCount,
        response: result.response,
        history_file: historyFile,
        elapsed_seconds: result.elapsed_seconds
      }, null, 2));
    } else {
      console.error('Codex extraction failed:', result.error || 'Unknown error');
      process.exit(1);
    }
  } catch (err) {
    console.error('Failed to communicate with Codex:', err.message);
    process.exit(1);
  } finally {
    try {
      if (fs.existsSync(tmpPromptFile)) {
        fs.unlinkSync(tmpPromptFile);
      }
    } catch (_) {}
  }
}

main();
