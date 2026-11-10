---
name: instant-publish
description: Automated one-click deployment skill for Vercel and Google Cloud Run. Validates builds, synchronizes environment variables, and pushes static or full-stack web applications live instantly.
---

# Instant Publish Skill (`/instant-publish`)

## When to Use
- Deploying single-page web applications, dashboards, or AI tools to production in seconds.
- Automatically validating asset paths, bundle size, and responsive constraints before pushing.
- Orchestrating automated deployments via Vercel MCP (`@vercel/mcp-server`) or `gcloud run deploy`.

---

## 🚀 The Instant Publish Pipeline

### 1. Pre-Flight Asset & Code Verification
- Verify `index.html` syntax, script integrity, and CSS constraints.
- Confirm all images and media assets resolve to live CDNs or Google Cloud Storage endpoints.
- Check responsive styles: ensure `overflow-x: clip` or `hidden` to eliminate horizontal scroll blowout on mobile.

### 2. Deployment Triggers
- **Vercel MCP**:
  ```bash
  # Deploy to production using Vercel CLI / MCP
  npx vercel --prod --yes --token $VERCEL_TOKEN
  ```
- **Google Cloud Run**:
  ```bash
  gcloud run deploy --source . --allow-unauthenticated
  ```

### 3. Verification & Live Ping
- Perform an automated HTTP status ping (`curl -sI <production-url>`) to confirm `HTTP/2 200 OK`.
- Return the live production URL and QR code directly in the agent transcript.
