import {
  AIError,
  type AIErrorCode,
  type AIProvider,
  type AIRequest,
  type AIResult,
} from "../types";

const TIMEOUT_MS = 25_000;

interface GeminiResponse {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    finishReason?: string;
  }[];
  promptFeedback?: { blockReason?: string };
}

export function createGeminiProvider(): AIProvider {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  return {
    name: "gemini",

    async generate(request: AIRequest): Promise<AIResult> {
      if (!apiKey) {
        throw new AIError("not_configured", "GEMINI_API_KEY is missing");
      }

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

      const body = {
        systemInstruction: { parts: [{ text: request.system }] },
        contents: request.messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          maxOutputTokens: request.maxOutputTokens,
          temperature: request.temperature,
        },
      };

      let response: Response;
      try {
        response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(TIMEOUT_MS),
          cache: "no-store",
        });
      } catch (err) {
        const timedOut =
          err instanceof Error &&
          (err.name === "TimeoutError" || err.name === "AbortError");
        throw new AIError(
          timedOut ? "timeout" : "network",
          timedOut ? "Gemini request timed out" : "Could not reach Gemini",
        );
      }

      if (!response.ok) {
        const detail = (await response.text().catch(() => "")).slice(0, 500);
        let code: AIErrorCode = "provider_error";
        if (response.status === 429) code = "rate_limited";
        else if (response.status === 400) code = "bad_request";
        else if (response.status === 401 || response.status === 403) code = "auth";
        throw new AIError(code, `Gemini HTTP ${response.status}`, {
          status: response.status,
          detail,
        });
      }

      let data: GeminiResponse;
      try {
        data = (await response.json()) as GeminiResponse;
      } catch {
        throw new AIError("provider_error", "Gemini sent a response that is not JSON");
      }

      if (data.promptFeedback?.blockReason) {
        throw new AIError("blocked", "Gemini blocked the prompt", {
          reason: data.promptFeedback.blockReason,
        });
      }

      const text = (data.candidates?.[0]?.content?.parts ?? [])
        .map((part) => part.text ?? "")
        .join("")
        .trim();

      if (!text) {
        throw new AIError("empty", "Gemini returned an empty response", {
          finishReason: data.candidates?.[0]?.finishReason,
        });
      }

      return { text, provider: "gemini", model };
    },
  };
}
