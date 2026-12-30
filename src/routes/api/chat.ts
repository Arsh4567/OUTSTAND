import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import {
  SUPABASE_RUNTIME_PUBLISHABLE_KEY,
  SUPABASE_RUNTIME_URL,
} from "@/integrations/supabase/runtime-config";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function env(...names: string[]) {
  return names
    .map((name) => process.env[name])
    .find((value) => typeof value === "string" && value.trim())
    ?.trim();
}

function getProvider() {
  const groqKey = env("GROQ_API_KEY");
  const geminiKey = env("GEMINI_API_KEY", "GOOGLE_GENERATIVE_AI_API_KEY", "GOOGLE_API_KEY");
  if (groqKey) {
    return {
      name: "groq",
      model: createGroq({ apiKey: groqKey })(env("GROQ_MODEL") || "openai/gpt-oss-20b"),
    };
  }
  if (geminiKey) {
    return {
      name: "gemini",
      model: createGoogleGenerativeAI({ apiKey: geminiKey })(
        env("GEMINI_MODEL") || "gemini-2.5-flash-lite",
      ),
    };
  }
  throw new Error("No AI provider is configured on the server.");
}

function getSupabaseConfig() {
  const url = env("SUPABASE_URL", "VITE_SUPABASE_URL") || SUPABASE_RUNTIME_URL;
  const key =
    env(
      "SUPABASE_PUBLISHABLE_KEY",
      "VITE_SUPABASE_PUBLISHABLE_KEY",
      "SUPABASE_ANON_KEY",
      "VITE_SUPABASE_ANON_KEY",
    ) || SUPABASE_RUNTIME_PUBLISHABLE_KEY;
  return { url, key };
}

async function authenticate(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return { error: json({ error: "Authentication required.", code: "AUTH_REQUIRED" }, 401) };
  }
  const token = authorization.slice(7).trim();
  const { url, key } = getSupabaseConfig();
  if (!url || !key || !token) {
    return {
      error: json({ error: "Authentication service unavailable.", code: "AUTH_UNAVAILABLE" }, 503),
    };
  }
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) {
    return { error: json({ error: "Authentication failed.", code: "AUTH_INVALID" }, 401) };
  }
  return { client, userId: data.user.id };
}

type AppContextPayload = {
  name?: string;
  habits?: Array<{ id?: string; name?: string; emoji?: string }>;
  completedToday?: string[];
  xp?: number;
  bestStreak?: number;
  dopamineScore?: number;
};

function buildSystemPrompt(appContext?: AppContextPayload) {
  const parts = [
    "You are OUTSTAND Intelligence, a focused, practical execution coach.",
    "Give concise, actionable, direct guidance without hype or fluff.",
    "Use only facts provided in context. Never invent IDs or claim database writes succeeded.",
  ];
  if (appContext && typeof appContext === "object") {
    const habitList = Array.isArray(appContext.habits)
      ? appContext.habits
          .slice(0, 20)
          .map((habit) => habit?.name)
          .filter((name): name is string => typeof name === "string" && name.trim().length > 0)
      : [];
    const completedCount = Array.isArray(appContext.completedToday)
      ? appContext.completedToday.length
      : 0;
    const summary: string[] = [];
    if (typeof appContext.name === "string" && appContext.name.trim()) {
      summary.push(`User: ${appContext.name.trim().slice(0, 80)}`);
    }
    if (typeof appContext.xp === "number") summary.push(`XP: ${appContext.xp}`);
    if (typeof appContext.bestStreak === "number") {
      summary.push(`Best streak: ${appContext.bestStreak}`);
    }
    if (typeof appContext.dopamineScore === "number") {
      summary.push(`Momentum score: ${appContext.dopamineScore}/100`);
    }
    if (habitList.length > 0) {
      summary.push(
        `Habits (${completedCount}/${habitList.length} completed today): ${habitList.join(", ")}`,
      );
    }
    if (summary.length > 0) {
      parts.push(`\nCurrent user snapshot:\n${summary.join("\n")}`);
    }
  }
  return parts.join("\n");
}

function normalizeMessages(raw: unknown): UIMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((message): UIMessage | null => {
      if (!message || typeof message !== "object") return null;
      const record = message as Record<string, unknown>;
      const role = record.role === "assistant" ? "assistant" : "user";
      const id = typeof record.id === "string" ? record.id : crypto.randomUUID();
      let text = "";
      if (Array.isArray(record.parts)) {
        text = record.parts
          .filter(
            (part): part is { type: "text"; text: string } =>
              !!part &&
              typeof part === "object" &&
              (part as { type?: unknown }).type === "text" &&
              typeof (part as { text?: unknown }).text === "string",
          )
          .map((part) => part.text)
          .join("");
      } else if (typeof record.content === "string") {
        text = record.content;
      }
      if (!text.trim()) return null;
      return { id, role, parts: [{ type: "text", text }] };
    })
    .filter((message): message is UIMessage => message !== null)
    .slice(-12);
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const auth = await authenticate(request);
          if ("error" in auth) return auth.error;
          const provider = getProvider();
          return json({
            ok: true,
            service: "outstand-ai",
            status: "ready",
            provider: provider.name,
          });
        } catch (error) {
          return json(
            {
              ok: false,
              service: "outstand-ai",
              status: "unavailable",
              error: error instanceof Error ? error.message : "AI unavailable",
            },
            503,
          );
        }
      },
      DELETE: async ({ request }) => {
        try {
          const auth = await authenticate(request);
          if ("error" in auth) return auth.error;
          const { error } = await auth.client
            .from("chat_messages")
            .delete()
            .eq("user_id", auth.userId);
          if (error) {
            return json({ error: "Could not clear AI memory.", code: "MEMORY_CLEAR_FAILED" }, 500);
          }
          return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
        } catch (error) {
          return json(
            { error: error instanceof Error ? error.message : "Could not clear AI memory." },
            500,
          );
        }
      },
      POST: async ({ request }) => {
        try {
          const auth = await authenticate(request);
          if ("error" in auth) return auth.error;
          const body = (await request.json().catch(() => null)) as {
            messages?: unknown;
            appContext?: AppContextPayload;
          } | null;
          const uiMessages = normalizeMessages(body?.messages);
          if (!uiMessages.some((message) => message.role === "user")) {
            return json({ error: "A user message is required.", code: "NO_USER_MESSAGE" }, 400);
          }
          const provider = getProvider();
          const result = streamText({
            model: provider.model,
            system: buildSystemPrompt(body?.appContext),
            messages: convertToModelMessages(uiMessages),
            maxOutputTokens: 1400,
            maxRetries: 0,
            abortSignal: request.signal,
          });
          return result.toUIMessageStreamResponse({
            originalMessages: uiMessages,
            headers: {
              "Cache-Control": "no-cache, no-transform",
              "X-Accel-Buffering": "no",
            },
            onError: (error) => {
              const message = error instanceof Error ? error.message : String(error);
              return /429|quota|rate[_ -]?limit|resource[_ -]?exhausted/i.test(message)
                ? "AI provider is temporarily rate-limited. Please retry shortly."
                : "AI request failed. Please try again.";
            },
          });
        } catch (error) {
          console.error("[api/chat] request failed", error);
          const message = error instanceof Error ? error.message : "AI request failed.";
          const isRateLimited = /429|quota|rate[_ -]?limit|resource[_ -]?exhausted/i.test(message);
          return json(
            {
              error: isRateLimited
                ? "AI provider is temporarily rate-limited. Please retry shortly."
                : message,
              code: isRateLimited ? "AI_QUOTA_EXCEEDED" : "AI_REQUEST_FAILED",
            },
            isRateLimited ? 429 : 500,
          );
        }
      },
    },
  },
});
