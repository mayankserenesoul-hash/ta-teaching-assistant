import { getFlags } from "@/lib/admin/flags";
import { recordEvent } from "@/lib/events";
import { logger } from "@/lib/logger";
import { createGeminiProvider } from "./providers/gemini";
import {
  AIError,
  type AIProvider,
  type AIRequest,
  type AIResult,
} from "./types";

// To add another provider later: write its file in providers/,
// then add ONE line here. Nothing else in the app needs to change.
const REGISTRY: Record<string, () => AIProvider> = {
  gemini: createGeminiProvider,
};

const RETRYABLE = new Set(["network", "timeout", "provider_error"]);

export function getProvider(): AIProvider {
  const name = (process.env.AI_PROVIDER || "gemini").toLowerCase();
  const factory = REGISTRY[name];
  if (!factory) {
    throw new AIError("not_configured", `Unknown AI_PROVIDER "${name}"`);
  }
  return factory();
}

/** The one function every feature uses to talk to the AI. */
export async function generateText(request: AIRequest): Promise<AIResult> {
  // The admin can switch the AI off from the Admin page.
  if (!(await getFlags()).ai) {
    throw new AIError("disabled", "AI is switched off by the admin");
  }

  const started = Date.now();
  let provider: AIProvider | undefined;
  let lastError: AIError | undefined;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      provider = getProvider();
      const result = await provider.generate(request);
      logger.info("ai.success", {
        provider: result.provider,
        model: result.model,
        attempt,
        ms: Date.now() - started,
      });
      return result;
    } catch (err) {
      lastError =
        err instanceof AIError
          ? err
          : new AIError("provider_error", "Unexpected AI failure");
      logger.error("ai.failure", {
        provider: provider?.name,
        code: lastError.code,
        message: lastError.message,
        details: lastError.details,
        attempt,
        ms: Date.now() - started,
      });
      await recordEvent("error", "ai.failure", {
        code: lastError.code,
        provider: provider?.name ?? null,
        attempt,
        message: lastError.message.slice(0, 200),
      });
      // Retry once, but only for temporary problems.
      if (attempt === 1 && RETRYABLE.has(lastError.code)) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        continue;
      }
      break;
    }
  }

  throw lastError ?? new AIError("provider_error", "Unexpected AI failure");
}
