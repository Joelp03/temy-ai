import OpenAI from "openai";
import { FUNCTIONS_CALL, type FunctionCall } from "../function";
import type { ChatCompletionMessageToolCall } from "openai/resources";

export interface AIConfig {
  apiKey: string;
  baseURL: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

export interface AIMessage {
  role: string;
  content: string;
  timestamp: Date;
}
export interface Function {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: object;
    required: string[];
  };
}

export interface ToolCall {
  name: string;
  args: Record<string, any>;
}
export interface AIResponse {
  response: string;
  functionCalls?: ToolCall[];
}

export class AIProvider {
  private config: AIConfig;
  private conversationHistory: AIMessage[] = [];
  private client!: OpenAI;

  constructor(config: AIConfig) {
    this.config = config;
    this.connect();
  }

  /**
   * Connect to the OpenAI API.
   * This function is called by the constructor and should not be called directly.
   * @remarks
   * The `apiKey` is required by the library, but it is not used by Ollama.
   * The `baseURL` is the URL of the OpenAI API.
   */
  async connect() {
    this.client = new OpenAI({
      apiKey: this.config.apiKey, // requerido por la librería, aunque Ollama no lo use
      baseURL: this.config.baseURL,
    });
  }

  async sendMessage(message: string): Promise<AIResponse> {
    const response = await this.client.chat.completions.create({
      model: this.config.model,
      messages: [{ role: "user", content: message }],
      temperature: this.config.temperature,
      max_tokens: this.config.maxTokens,
      tools: FUNCTIONS_CALL,
    });

    const msg = response.choices[0]?.message;

    if (!msg) return { response: "" };

    if (msg.tool_calls && msg.tool_calls.length > 0) {
      console.log("tool call ", msg.tool_calls);
      const functionCalls: ToolCall[] = [];
      for (const toolCall of msg.tool_calls) {

        if (toolCall.type !== "function") continue;

        const args = JSON.parse(toolCall.function.arguments);

        const functionCall: ToolCall = {
          name: toolCall.function.name,
          args: args,
        };
        functionCalls.push(functionCall);
      }
      return {
        response: msg.content || "",
        functionCalls: functionCalls,
      };
    }

    return {
      response: msg.content || "",
    };
  }
}
