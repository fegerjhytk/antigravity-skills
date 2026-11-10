---
name: jack-mcp-config
description: Jack Roberts' MCP (Model Context Protocol) configuration guide for linking Google Antigravity to external knowledge engines (NotebookLM), workflow tools (n8n), and live databases.
---

# Jack Roberts' AntiGravity MCP Configuration (`/jack-mcp-config`)

## Overview
Connects Google Antigravity directly to external automation services and knowledge bases using the Model Context Protocol (MCP) in `~/.gemini/config/mcp_config.json`.

---

## 🛠️ Recommended MCP Server Integrations

### 1. NotebookLM MCP (Knowledge Brain)
Enables Antigravity to query private project research, client documents, and meeting transcripts without blowing local context windows:
```json
{
  "mcpServers": {
    "notebooklm": {
      "command": "node",
      "args": ["/Users/admin/.gemini/mcp/notebooklm/index.js"]
    }
  }
}
```

### 2. N8N & Webhook MCP (Automation Handshake)
Trigger and inspect background n8n automation workflows directly from agent prompts:
```json
{
  "mcpServers": {
    "n8n": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-n8n"],
      "env": {
        "N8N_API_URL": "http://localhost:5678/api/v1",
        "N8N_API_KEY": "YOUR_N8N_KEY"
      }
    }
  }
}
```

### 3. File System & Asset MCP
Safe local asset inspection and export pipelines for client collateral and downloads.
