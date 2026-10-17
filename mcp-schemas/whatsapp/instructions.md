# WhatsApp MCP Server Best Practices & Guide

The WhatsApp MCP server enables direct programmatic access to WhatsApp via a local Baileys multi-device socket.

## Available Tools

1. `whatsapp_status`:
   - Checks if the client is currently connected, authenticated, and ready.
   - Use before sending critical messages to verify session health.

2. `whatsapp_send_message`:
   - Parameters:
     - `to`: Destination phone number with country code (e.g. `919810145634` or `+919810145634`) or WhatsApp JID (`<number>@s.whatsapp.net` or `<group_id>@g.us`).
     - `message`: Text message or caption.
     - `media_path` (optional): Absolute file path to an image (`.png`, `.jpg`, `.webp`) or document (`.pdf`, `.ai`, etc.).

3. `whatsapp_list_recent_chats`:
   - Returns the list of recent conversations, timestamps, and message snippets.
   - Parameter: `limit` (default: 20).

4. `whatsapp_get_chat_history`:
   - Retrieves recent messages for a specific chat JID or phone number.
   - Parameters: `chat_id`, `limit` (default: 20).

## Phone Number Formatting Rules
- Always use international format without symbols: e.g. for Indian numbers use `9198XXXXXXXX` instead of `098XXXXXXXX` or `98XXXXXXXX`.
- Strips non-digit characters automatically, but country code must always be prefixed.

## Rate Limiting & Safety
- Do not spam or bulk broadcast messages to avoid automated account bans from WhatsApp.
- Always confirm recipient identity before sending messages.
