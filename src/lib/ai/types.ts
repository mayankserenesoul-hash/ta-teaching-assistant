export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface AIRequest {
  system: string;
  messages: ChatMessage[];
  maxOutputTokens: number;
  temperature: number;
}

export interface AIResult {
  text: string;
  provider: string;
  model: string;
}

/** Every AI provider (Gemini now, others later) must look like this. */
export interface AIProvider {
  readonly name: string;
  generate(request: AIRequest): Promise<AIResult>;
}

export type AIErrorCode =
  | "not_configured"
  | "network"
  | "timeout"
  | "rate_limited"
  | "bad_request"
  | "auth"
  | "blocked"
  | "empty"
  | "disabled"
  | "provider_error";

/** Technical error for the admin logs. Students never see its message. */
export class AIError extends Error {
  constructor(
    public code: AIErrorCode,
    message: string,
    public details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "AIError";
  }
}

/** The only error text a student ever sees. */
export const FRIENDLY_AI_MESSAGE =
  "TA couldn't generate that right now. Please try again.";
