/**
 * Arch Linux AI Chat Assistant
 * Built on Cloudflare Workers AI with Llama 3.3
 */

export interface Env {
  AI: Ai;
  MEMORY: KVNamespace;
  SYSTEM_PROMPT: string;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatRequest {
  message: string;
  sessionId?: string;
  stream?: boolean;
}

interface ConversationHistory {
  messages: ChatMessage[];
  lastUpdated: number;
}

// Maximum conversation history to maintain context without exceeding token limits
const MAX_HISTORY_MESSAGES = 10;
const CONVERSATION_TTL = 60 * 60 * 24; // 24 hours in seconds

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    
    // CORS headers for frontend
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // Health check endpoint
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok", service: "arch-linux-assistant" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Main chat endpoint
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const body = await request.json() as ChatRequest;
        
        if (!body.message || typeof body.message !== "string") {
          return new Response(
            JSON.stringify({ error: "Message is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const sessionId = body.sessionId || crypto.randomUUID();
        const shouldStream = body.stream === true;

        // Get or create conversation history
        let history = await getConversationHistory(env.MEMORY, sessionId);
        
        // Add user message to history
        history.messages.push({
          role: "user",
          content: body.message,
        });

        // Prepare messages for the model
        const messages: ChatMessage[] = [
          { role: "system", content: env.SYSTEM_PROMPT },
          ...history.messages.slice(-MAX_HISTORY_MESSAGES),
        ];

        if (shouldStream) {
          // Streaming response
          const stream = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
            messages,
            stream: true,
            max_tokens: 2048,
          });

          // For streaming, we need to capture the response for history
          // We'll update history after streaming completes
          ctx.waitUntil(
            (async () => {
              // Note: For proper streaming history, you'd need to buffer the response
              // This is a simplified version
            })()
          );

          return new Response(stream, {
            headers: {
              ...corsHeaders,
              "Content-Type": "text/event-stream",
              "Cache-Control": "no-cache",
              "Connection": "keep-alive",
            },
          });
        } else {
          // Non-streaming response
          const response = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
            messages,
            max_tokens: 2048,
          }) as { response: string };

          const assistantMessage = response.response;

          // Add assistant response to history
          history.messages.push({
            role: "assistant",
            content: assistantMessage,
          });

          // Trim history if too long
          if (history.messages.length > MAX_HISTORY_MESSAGES * 2) {
            history.messages = history.messages.slice(-MAX_HISTORY_MESSAGES);
          }

          // Save updated history
          history.lastUpdated = Date.now();
          await saveConversationHistory(env.MEMORY, sessionId, history);

          return new Response(
            JSON.stringify({
              response: assistantMessage,
              sessionId,
            }),
            {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }
      } catch (error) {
        console.error("Chat error:", error);
        return new Response(
          JSON.stringify({ error: "Failed to process chat request", details: String(error) }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Clear conversation history
    if (url.pathname === "/api/clear" && request.method === "POST") {
      try {
        const body = await request.json() as { sessionId: string };
        if (body.sessionId) {
          await env.MEMORY.delete(`conversation:${body.sessionId}`);
          return new Response(
            JSON.stringify({ success: true, message: "Conversation cleared" }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({ error: "Session ID required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      } catch (error) {
        return new Response(
          JSON.stringify({ error: "Failed to clear conversation" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Get conversation history
    if (url.pathname === "/api/history" && request.method === "GET") {
      const sessionId = url.searchParams.get("sessionId");
      if (!sessionId) {
        return new Response(
          JSON.stringify({ error: "Session ID required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const history = await getConversationHistory(env.MEMORY, sessionId);
      return new Response(
        JSON.stringify({ sessionId, messages: history.messages }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // API documentation
    if (url.pathname === "/" || url.pathname === "/api") {
      return new Response(
        JSON.stringify({
          name: "Arch Linux AI Assistant API",
          version: "1.0.0",
          endpoints: {
            "POST /api/chat": {
              description: "Send a message to the Arch Linux assistant",
              body: {
                message: "string (required) - Your question or message",
                sessionId: "string (optional) - Session ID for conversation continuity",
                stream: "boolean (optional) - Enable streaming response",
              },
            },
            "POST /api/clear": {
              description: "Clear conversation history",
              body: {
                sessionId: "string (required) - Session ID to clear",
              },
            },
            "GET /api/history": {
              description: "Get conversation history",
              query: {
                sessionId: "string (required) - Session ID",
              },
            },
            "GET /health": {
              description: "Health check endpoint",
            },
          },
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response("Not Found", { status: 404, headers: corsHeaders });
  },
};

// Helper functions for conversation memory
async function getConversationHistory(kv: KVNamespace, sessionId: string): Promise<ConversationHistory> {
  const key = `conversation:${sessionId}`;
  const stored = await kv.get(key, "json") as ConversationHistory | null;
  
  if (stored) {
    return stored;
  }
  
  return {
    messages: [],
    lastUpdated: Date.now(),
  };
}

async function saveConversationHistory(
  kv: KVNamespace,
  sessionId: string,
  history: ConversationHistory
): Promise<void> {
  const key = `conversation:${sessionId}`;
  await kv.put(key, JSON.stringify(history), {
    expirationTtl: CONVERSATION_TTL,
  });
}
