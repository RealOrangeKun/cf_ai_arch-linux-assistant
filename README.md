# Archie - Arch Linux AI Chat Assistant

An AI-powered chat assistant specialized in Arch Linux support, built on Cloudflare Workers AI with Llama 3.3. Meet **Archie**, your friendly and knowledgeable Arch Linux expert!

## 🚀 Live Demo

- **Chat UI**: https://arch-linux-assistant-ui.pages.dev
- **API**: https://arch-linux-assistant.yousseftarekali04.workers.dev

## Features

- 🤖 **LLM Integration**: Uses Llama 3.3 70B (FP8) via Cloudflare Workers AI
- 💬 **Chat Interface**: Modern, responsive web UI with dark/light themes
- 🧠 **Conversation Memory**: Maintains context across messages using Cloudflare KV
- 🔄 **Session Isolation**: Each user gets their own private conversation
- 🐧 **Arch Linux Expertise**: System prompt tuned for Arch Linux troubleshooting and guidance
- 🎨 **Theming**: Dark mode (default) and light mode with Arch Linux styling

## Architecture

```
┌─────────────────┐     ┌──────────────────────┐     ┌─────────────────┐
│   Frontend      │────▶│  Cloudflare Worker   │────▶│  Workers AI     │
│   (Chat UI)     │     │  (API + State)       │     │  (Llama 3.3)    │
└─────────────────┘     └──────────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │  Cloudflare KV  │
                        │  (Memory/State) │
                        └─────────────────┘
```

## Prerequisites

- Node.js 18+ 
- npm or pnpm
- Cloudflare account with Workers AI access
- Wrangler CLI

## Quick Start

### 1. Clone and Install

```bash
cd cf_ai_arch-linux-assistant
npm install
```

### 2. Create KV Namespace

```bash
# Create the KV namespace for conversation memory
npx wrangler kv:namespace create MEMORY

# Copy the output ID and update wrangler.toml
```

Update `wrangler.toml` with the KV namespace ID from the output.

### 3. Run Locally

```bash
npm run dev
```

The API will be available at `http://localhost:8787`

### 4. Deploy to Cloudflare

```bash
npm run deploy
```

## API Endpoints

### POST /api/chat
Send a message to the Arch Linux assistant.

**Request:**
```json
{
  "message": "How do I install packages with pacman?",
  "sessionId": "optional-session-id",
  "stream": false
}
```

**Response:**
```json
{
  "response": "To install packages with pacman, use...",
  "sessionId": "generated-session-id"
}
```

### POST /api/clear
Clear conversation history for a session.

**Request:**
```json
{
  "sessionId": "your-session-id"
}
```

### GET /api/history?sessionId=xxx
Retrieve conversation history for a session.

### GET /health
Health check endpoint.

## Testing the API

### Using the test script:
```bash
# Make sure the dev server is running first
npm run dev

# In another terminal
npm test
```

### Using curl:
```bash
# Health check
curl http://localhost:8787/health

# Send a chat message
curl -X POST http://localhost:8787/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "How do I update my Arch Linux system?"}'

# With streaming
curl -X POST http://localhost:8787/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Explain pacman hooks", "stream": true}'
```

## Configuration

### Environment Variables (wrangler.toml)

- `SYSTEM_PROMPT`: The system prompt that defines the AI's personality and expertise

### Model Configuration

The worker uses `@cf/meta/llama-3.3-70b-instruct-fp8-fast` with:
- `max_tokens`: 2048 (adjustable in src/index.ts)
- Conversation history limit: 10 messages (to manage context window)

## Project Structure

```
cf_ai_arch-linux-assistant/
├── src/
│   └── index.ts          # Main Worker API code
├── frontend/
│   ├── index.html        # Chat UI HTML
│   ├── styles.css        # Styles with dark/light themes
│   └── app.js            # Frontend JavaScript
├── wrangler.toml         # Cloudflare Worker configuration
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
├── test-api.js           # API test script
├── README.md             # This file
└── PROMPTS.md            # AI prompts used in development
```

## Components Checklist

- ✅ **LLM**: Llama 3.3 70B via Workers AI
- ✅ **Workflow/Coordination**: Cloudflare Workers
- ✅ **User Input**: Web chat interface (Cloudflare Pages)
- ✅ **Memory/State**: Cloudflare KV for conversation history

## License

MIT

## Acknowledgments

- Built with [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/)
- Powered by [Meta's Llama 3.3](https://llama.meta.com/)
