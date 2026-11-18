import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const ASSETS_DIR = '/Users/admin/.gemini/antigravity/brain/60421c62-5098-418f-8bd9-00583ce03e95/storyboard_assets';
const OUTPUT_IMAGE = path.join(ASSETS_DIR, 'Sunken_Observatorium_Production_Storyboard.png');

function toBase64(filename) {
  const p = path.join(ASSETS_DIR, filename);
  if (fs.existsSync(p)) {
    return `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
  }
  return '';
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  body {
    background: #090b10;
    color: #e2e8f0;
    width: 2400px;
    height: 1350px;
    padding: 36px 44px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid rgba(255,255,255,0.1);
    padding-bottom: 20px;
    margin-bottom: 24px;
  }
  .title-group h1 {
    font-size: 32px;
    font-weight: 800;
    letter-spacing: 1px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .title-group h1 span {
    font-size: 15px;
    padding: 4px 12px;
    background: linear-gradient(135deg, #0284c7, #0369a1);
    border-radius: 6px;
    letter-spacing: 1.5px;
    font-weight: 700;
    text-transform: uppercase;
  }
  .title-group p {
    font-size: 16px;
    color: #94a3b8;
    margin-top: 6px;
  }
  .meta-pills {
    display: flex;
    gap: 12px;
  }
  .pill {
    background: rgba(30, 41, 59, 0.8);
    border: 1px solid rgba(255,255,255,0.12);
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 600;
    color: #38bdf8;
  }
  .pill.highlight {
    background: rgba(245, 158, 11, 0.15);
    border-color: rgba(245, 158, 11, 0.4);
    color: #fbbf24;
  }

  .content-grid {
    display: grid;
    grid-template-columns: 480px 1fr;
    gap: 28px;
    flex: 1;
    min-height: 0;
  }

  /* Left: Character Dossier */
  .char-panel {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 16px;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .panel-title {
    font-size: 18px;
    font-weight: 700;
    color: #f1f5f9;
    letter-spacing: 0.5px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    padding-bottom: 10px;
    display: flex;
    justify-content: space-between;
  }
  .char-images {
    display: flex;
    gap: 14px;
    height: 380px;
  }
  .char-img-wrap {
    flex: 1;
    border-radius: 12px;
    overflow: hidden;
    background: #000;
    border: 1px solid rgba(255,255,255,0.12);
    position: relative;
  }
  .char-img-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .char-img-tag {
    position: absolute;
    bottom: 8px;
    left: 8px;
    background: rgba(0,0,0,0.75);
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
  }
  .spec-table {
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-size: 14px;
    background: rgba(0,0,0,0.3);
    padding: 16px;
    border-radius: 10px;
    border: 1px solid rgba(255,255,255,0.05);
  }
  .spec-row {
    display: flex;
    justify-content: space-between;
  }
  .spec-label { color: #64748b; font-weight: 600; }
  .spec-val { color: #cbd5e1; font-weight: 500; text-align: right; }
  .spec-val.accent { color: #38bdf8; font-weight: 600; }
  .acting-note {
    font-size: 13px;
    line-height: 1.5;
    color: #94a3b8;
    background: rgba(30, 41, 59, 0.4);
    padding: 14px;
    border-radius: 10px;
    border-left: 3px solid #38bdf8;
  }

  /* Right: 5-Shot Storyboard Grid */
  .shots-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .shots-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 20px;
    flex: 1;
  }
  .shot-card {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 14px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .shot-card.shot-5-wide {
    grid-column: span 2;
  }
  .shot-thumb-container {
    width: 100%;
    height: 240px;
    position: relative;
    background: #000;
    overflow: hidden;
  }
  .shot-thumb-container img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .shot-badge {
    position: absolute;
    top: 10px;
    left: 10px;
    background: rgba(0, 0, 0, 0.8);
    backdrop-filter: blur(4px);
    border: 1px solid rgba(255,255,255,0.2);
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 800;
    color: #38bdf8;
    letter-spacing: 0.5px;
  }
  .shot-timing {
    position: absolute;
    top: 10px;
    right: 10px;
    background: rgba(245, 158, 11, 0.85);
    color: #000;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.5px;
  }
  .shot-info {
    padding: 16px 18px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
    background: rgba(15, 23, 42, 0.9);
  }
  .shot-title {
    font-size: 16px;
    font-weight: 700;
    color: #ffffff;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .shot-type-pill {
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    background: rgba(255,255,255,0.06);
    padding: 3px 8px;
    border-radius: 4px;
  }
  .shot-desc {
    font-size: 13px;
    color: #94a3b8;
    line-height: 1.45;
  }
  .shot-motion {
    font-size: 12px;
    color: #38bdf8;
    font-weight: 600;
  }
  .dialogue-box {
    margin-top: auto;
    background: rgba(245, 158, 11, 0.1);
    border-left: 3px solid #fbbf24;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 13px;
    color: #fde68a;
    font-style: italic;
  }
</style>
</head>
<body>

<div class="header">
  <div class="title-group">
    <h1>KAELEN VANCE: THE SUNKEN OBSERVATORIUM <span>Master Storyboard</span></h1>
    <p>15-Second Multi-Shot Cinematic Sequence • Google Flow Omni 1.2 Flash + Nano Banana 2.1</p>
  </div>
  <div class="meta-pills">
    <div class="pill">Format: 16:9 Widescreen</div>
    <div class="pill">Structure: 5 Shots × 3.0s</div>
    <div class="pill highlight">Voice: Algenib (Male, Low Pitch)</div>
  </div>
</div>

<div class="content-grid">
  <!-- Character Dossier -->
  <div class="char-panel">
    <div class="panel-title">
      <span>CHARACTER DOSSIER</span>
      <span style="color:#38bdf8; font-size:14px;">KAELEN VANCE</span>
    </div>

    <div class="char-images">
      <div class="char-img-wrap">
        <img src="${toBase64('kaelen_fullbody.png')}" alt="Full Body">
        <div class="char-img-tag">Full-Body Standing</div>
      </div>
      <div class="char-img-wrap">
        <img src="${toBase64('shot4_kaelen_dialogue.png')}" alt="Portrait">
        <div class="char-img-tag">Cinematic Close-Up</div>
      </div>
    </div>

    <div class="spec-table">
      <div class="spec-row">
        <span class="spec-label">Age / Archetype:</span>
        <span class="spec-val">Middle-Aged Rugged Explorer</span>
      </div>
      <div class="spec-row">
        <span class="spec-label">Wardrobe:</span>
        <span class="spec-val">Charcoal Duster Coat, Brass Buckles</span>
      </div>
      <div class="spec-row">
        <span class="spec-label">Pants & Boots:</span>
        <span class="spec-val">Dark Cargo, Weathered Leather Boots</span>
      </div>
      <div class="spec-row">
        <span class="spec-label">Voice Model:</span>
        <span class="spec-val accent">Algenib (Male, Gravelly, Low Pitch)</span>
      </div>
      <div class="spec-row">
        <span class="spec-label">Key Equipment:</span>
        <span class="spec-val">Brass Astrolabe Lantern, Hydro-Tide Compass</span>
      </div>
    </div>

    <div class="acting-note">
      <strong>Acting & Performance Contract:</strong> Stoic, weathered poise with intense analytical gaze. Measured, deliberate physical strides through tidal pools; speaks with gravelly reverence upon discovering the celestial alignment.
    </div>
  </div>

  <!-- 5-Shot Storyboard Grid -->
  <div class="shots-panel">
    <div class="shots-grid">

      <!-- SHOT 1 -->
      <div class="shot-card">
        <div class="shot-thumb-container">
          <img src="${toBase64('shot1_flooded_rotunda.png')}" alt="Shot 1">
          <div class="shot-badge">SHOT 01</div>
          <div class="shot-timing">0:00 - 0:03 (3s)</div>
        </div>
        <div class="shot-info">
          <div class="shot-title">
            <span>The Flooded Rotunda</span>
            <span class="shot-type-pill">Wide 35mm</span>
          </div>
          <p class="shot-desc">Flooded entrance of the ancient observatorium at twilight. Carved columns rise from crystal turquoise tide pools with submerged celestial astrolabes glowing softly.</p>
          <p class="shot-motion">🎥 Motion: Slow forward slider glide skimming water level</p>
        </div>
      </div>

      <!-- SHOT 2 -->
      <div class="shot-card">
        <div class="shot-thumb-container">
          <img src="${toBase64('shot2_kaelen_wading.png')}" alt="Shot 2">
          <div class="shot-badge">SHOT 02</div>
          <div class="shot-timing">0:03 - 0:06 (3s)</div>
        </div>
        <div class="shot-info">
          <div class="shot-title">
            <span>The Explorer Enters</span>
            <span class="shot-type-pill">Medium Tracking</span>
          </div>
          <p class="shot-desc">Kaelen Vance wades knee-deep through the tidal chamber holding an amber brass lantern high, inspecting astrological glyphs carved into the wet pillars.</p>
          <p class="shot-motion">🎥 Motion: Low-angle lateral track matching deliberate stride</p>
        </div>
      </div>

      <!-- SHOT 3 -->
      <div class="shot-card">
        <div class="shot-thumb-container">
          <img src="${toBase64('shot3_macro_gears.png')}" alt="Shot 3">
          <div class="shot-badge">SHOT 03</div>
          <div class="shot-timing">0:06 - 0:09 (3s)</div>
        </div>
        <div class="shot-info">
          <div class="shot-title">
            <span>Mechanism Awakening</span>
            <span class="shot-type-pill">Macro Dutch-Tilt</span>
          </div>
          <p class="shot-desc">Close-up of colossal submerged bronze cogwheels encrusted with coral unlocking and rotating counter-clockwise, releasing bubbles and bioluminescent light.</p>
          <p class="shot-motion">🎥 Motion: Dutch-tilt macro push-in on interlocking teeth</p>
        </div>
      </div>

      <!-- SHOT 4 -->
      <div class="shot-card">
        <div class="shot-thumb-container">
          <img src="${toBase64('shot4_kaelen_dialogue.png')}" alt="Shot 4">
          <div class="shot-badge">SHOT 04</div>
          <div class="shot-timing">0:09 - 0:12 (3s)</div>
        </div>
        <div class="shot-info">
          <div class="shot-title">
            <span>Spoken Realization</span>
            <span class="shot-type-pill">Medium Close-Up</span>
          </div>
          <p class="shot-desc">Kaelen looks upward in quiet awe, amber lantern glow illuminating his weathered features as caustics dance across his collar.</p>
          <p class="shot-motion">🎥 Motion: Slow dramatic push-in to eye level</p>
          <div class="dialogue-box">
            "It's aligning, after all this time. The ancient gears still remember their purpose."
          </div>
        </div>
      </div>

      <!-- SHOT 5 -->
      <div class="shot-card shot-5-wide">
        <div class="shot-thumb-container">
          <img src="${toBase64('shot5_relic_revealed.png')}" alt="Shot 5">
          <div class="shot-badge">SHOT 05</div>
          <div class="shot-timing">0:12 - 0:15 (3s)</div>
        </div>
        <div class="shot-info">
          <div class="shot-title">
            <span>The Vault Revealed</span>
            <span class="shot-type-pill">High Crane Climax</span>
          </div>
          <p class="shot-desc">Brilliant shaft of twilight starlight breaks through the open rotunda dome, illuminating a floating celestial crystal relic rising from the center pool as Kaelen looks on from below.</p>
          <p class="shot-motion">🎥 Motion: High-angle vertical crane pedestal pulling back to full reveal</p>
          <div class="dialogue-box">
            "Now we find what they were hiding."
          </div>
        </div>
      </div>

    </div>
  </div>
</div>

</body>
</html>
`;

async function render() {
  const htmlPath = path.join(ASSETS_DIR, 'storyboard_template.html');
  fs.writeFileSync(htmlPath, html, 'utf8');
  console.log('Saved HTML template to:', htmlPath);

  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const context = browser.contexts()[0];
  const page = await context.newPage();
  await page.setViewportSize({ width: 2400, height: 1350 });

  await page.goto(`file://${htmlPath}`, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: OUTPUT_IMAGE });
  console.log('Successfully generated full production storyboard image at:', OUTPUT_IMAGE);
  console.log('File size:', fs.statSync(OUTPUT_IMAGE).size, 'bytes');

  await page.close();
  await browser.close();
}

render().catch(console.error);
