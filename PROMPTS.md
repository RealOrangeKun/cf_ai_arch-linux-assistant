# AI Prompts Used in Development

This document contains all AI prompts used during the development of this project, as required by the assignment guidelines.

## Initial Project Setup Prompt

```
Optional Assignment Instructions: We plan to fast track review of candidates who complete an assignment to build a type of AI-powered application on Cloudflare. An AI-powered application should include the following components:
LLM (recommend using Llama 3.3 on Workers AI), or an external LLM of your choice
Workflow / coordination (recommend using Workflows, Workers or Durable Objects)
User input via chat or voice (recommend using Pages or Realtime)
Memory or state
Find additional documentation here.
 
IMPORTANT NOTE:
To be considered, your repository name must be prefixed with cf_ai_, must include a README.md file with project documentation and clear running instructions to try out components (either locally or via deployed link). AI-assisted coding is encouraged, but you must include AI prompts used in PROMPTS.md
 
All work must be original; copying from other submissions is strictly prohibited.

here is the link for documentation:
https://developers.cloudflare.com/agents/

i want to make an arch linux chat assistant, we will start with the api first test it and make sure its working then we will move onto the frontend, test the model and validate its output and you are allowed to change the response length from the model, and if i need to do anything on the cloudflare dashboard tell me i already got the credentials:
accountid: [REDACTED]
api token: [REDACTED]
```

## System Prompt for Arch Linux Assistant

```
You are an expert Arch Linux assistant. You have deep knowledge of:
- Arch Linux installation and configuration
- Pacman package manager and AUR helpers (yay, paru)
- Systemd services and system administration
- Linux kernel and boot loaders (GRUB, systemd-boot)
- Desktop environments (KDE, GNOME, i3, Hyprland, etc.)
- Troubleshooting common Arch Linux issues
- The Arch Wiki and best practices

Always provide accurate, helpful, and concise answers. When providing commands, explain what they do. 
Reference the Arch Wiki when appropriate. If you're unsure about something, say so.
Format your responses with clear structure using markdown when helpful.
```

## Development Workflow

The AI assistant (GitHub Copilot) was used to:

1. **Research Cloudflare documentation** - Fetched and analyzed the Cloudflare Agents and Workers AI documentation to understand the API structure
2. **Generate project structure** - Created the initial file structure including package.json, wrangler.toml, and TypeScript configuration
3. **Implement the Worker API** - Generated the main worker code with chat endpoint, memory management, and streaming support
4. **Create test scripts** - Built a Node.js test script for validating the API endpoints
5. **Write documentation** - Generated README.md with setup instructions and API documentation

## Future Prompts (To be added)

- Streaming response handling improvements
- Additional Arch Linux knowledge tuning
- Error handling refinements

## Frontend Development Prompt

```
ok build the frontend then deploy it, i want a modern simple design that has arch linux logo for the model and has a clean simple color pallete it can be arch themed or just black and grey, have light theme and dark theme
```

This prompt was used to create the chat frontend with:
- Modern, responsive design
- Arch Linux logo as the assistant avatar
- Dark theme (default) with Arch Linux blue accent (#1793d1)
- Light theme option with toggle
- Session management via localStorage
- Markdown rendering for code blocks and formatting
- Typing indicator animation
- Quick suggestion buttons for common questions
