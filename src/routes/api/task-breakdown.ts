import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";
import { z } from "zod";
import {
  SUPABASE_RUNTIME_PUBLISHABLE_KEY,
  SUPABASE_RUNTIME_URL,
} from "@/integrations/supabase/runtime-config";

const RequestSchema = z.object({
  milestone: z.string().trim().min(5).max(2000),
  availableMinutes: z.preprocess((value) => {
    const parsed = Number(value ?? 120);
    return Number.isFinite(parsed) ? Math.min(240, Math.max(15, Math.round(parsed))) : 120;
  }, z.number().int().min(15).max(240)),
});

const TaskSchema = z.object({
  title: z.string().trim().min(1).max(160),
  minutes: z.coerce.number().int().min(5).max(45),
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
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
  if (groqKey) return createGroq({ apiKey: groqKey })(env("GROQ_MODEL") || "openai/gpt-oss-20b");
  if (geminiKey) {
    return createGoogleGenerativeAI({ apiKey: geminiKey })(
      env("GEMINI_MODEL") || "gemini-2.5-flash-lite",
    );
  }
  throw new Error("No AI provider is currently available.");
}

async function authenticate(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return null;
  const token = authorization.slice("Bearer ".length).trim();
  if (!token || token.length > 4096) return null;
  const url = env("SUPABASE_URL", "VITE_SUPABASE_URL") || SUPABASE_RUNTIME_URL;
  const key =
    env("SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_PUBLISHABLE_KEY") ||
    SUPABASE_RUNTIME_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await client.auth.getUser(token);
  return error || !data.user ? null : data.user;
}

function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start < 0 || end < start) throw new Error("AI returned an invalid task plan.");
  return JSON.parse(cleaned.slice(start, end + 1));
}

export const Route = createFileRoute("/api/task-breakdown")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const user = await authenticate(request);
          if (!user) return json({ error: "Authentication required.", code: "UNAUTHORIZED" }, 401);

          const body = await request.json().catch(() => ({}));
          const parsed = RequestSchema.safeParse(body);
          if (!parsed.success) {
            return json(
              {
                error:
                  "Enter a milestone between 5 and 2000 characters and a time budget between 15 and 240 minutes.",
                code: "INVALID_PAYLOAD",
              },
              400,
            );
          }

          const { milestone, availableMinutes: budget } = parsed.data;
          const result = await generateText({
            model: getProvider(),
            temperature: 0.2,
            system:
              "You are OUTSTAND Smart Breakdown. Return ONLY a JSON array. Each item must have exactly title (string) and minutes (integer 5-45). Create 3-8 concrete, independently finishable actions, ordered by dependency. Total minutes must be <= the user's time budget. Do not add motivational fluff.",
            prompt: `User's milestone:\n${milestone}\n\nAvailable time budget: ${budget} minutes.`,
            maxRetries: 0,
          });

          let raw: unknown;
          try {
            raw = extractJson(result.text);
          } catch {
            return json(
              {
                error: "The AI returned an unusable task plan. Please try again.",
                code: "AI_INVALID_RESPONSE",
              },
              502,
            );
          }

          if (!Array.isArray(raw)) {
            return json(
              { error: "The AI returned an invalid task plan.", code: "AI_INVALID_RESPONSE" },
              502,
            );
          }

          const validated = z.array(TaskSchema).max(8).safeParse(raw);
          if (!validated.success) {
            return json(
              { error: "The AI returned an invalid task plan.", code: "AI_INVALID_RESPONSE" },
              502,
            );
          }

          let total = 0;
          const bounded = validated.data
            .filter((task) => {
              if (total + task.minutes > budget) return false;
              total += task.minutes;
              return true;
            })
            .map((task) => ({ id: crypto.randomUUID(), ...task }));

          if (!bounded.length) {
            return json(
              {
                error: "The AI could not create a usable focus queue.",
                code: "AI_EMPTY_PLAN",
              },
              502,
            );
          }

          return json({ tasks: bounded, totalMinutes: total, milestone });
        } catch (error) {
          console.error("Smart task breakdown failed", error);
          const status = (error as { status?: number })?.status;
          if (status === 429) {
            return json(
              {
                error: "The AI service is temporarily rate limited. Please try again shortly.",
                code: "AI_RATE_LIMITED",
              },
              429,
            );
          }
          return json(
            {
              error: "Smart task breakdown failed. Please try again.",
              code: "INTERNAL_SERVER_ERROR",
            },
            500,
          );
        }
      },
    },
  },
});
