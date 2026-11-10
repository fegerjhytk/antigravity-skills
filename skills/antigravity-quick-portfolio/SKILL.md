---
name: antigravity-quick-portfolio
description: Rapid 15-minute portfolio generation and Google Cloud Run deployment workflow from Pravesh Sudha's Antigravity Dev.to guide.
---

# AntiGravity Quick Portfolio & Cloud Run Deployment (`/antigravity-quick-portfolio`)

## Overview
Based on Pravesh Sudha's Google AI "New Year, New You" portfolio challenge, this workflow enables spinning up a high-performance, responsive portfolio in under 15 minutes using Google Antigravity with zero overengineering, followed by instant Google Cloud Run deployment.

---

## 🛠️ Core Principles & Architecture
1. **Lightweight & Framework-Free**:
   - Keep the core structure minimal: clean semantic HTML5 (`index.html`), utility CSS (Tailwind or custom lightweight CSS), and vanilla JavaScript.
   - Eliminates heavy build tools, hydration overhead, and framework lock-in.

2. **Project Showcase Pattern**:
   - Each project card features:
     - Clear problem & outcome summary.
     - Tech stack badges (e.g. AWS, Terraform, Python, AI Agents).
     - Direct **Demo** button opening a video modal (YouTube / MP4).
     - Outbound link to blog post or GitHub repository.

3. **Google Cloud Run Static Deployment**:
   - Containerize static files with an ultra-lightweight NGINX or Caddy server, or deploy directly via Cloud Build / Cloud Run:
     ```bash
     # Deploy directly from source directory
     gcloud run deploy portfolio-website \
       --source . \
       --region us-central1 \
       --allow-unauthenticated
     ```
   - Automatically maps custom domains and provisions managed SSL certificates.
