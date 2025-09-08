import OpenAI from "openai";
import { FUNCTIONS_CALL, type FunctionCall } from "../function";
import type { ChatCompletionMessageParam, ChatCompletionMessageToolCall } from "openai/resources";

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
  message: string;
  functionCalls: ToolCall[];
}

export class AIProvider {
  private config: AIConfig;
  private conversationHistory: AIMessage[] = [];
  private client!: OpenAI;

  constructor(config: AIConfig) {
    this.config = config;
    this.client = this.initialize();
  }

  /**
   * Connect to the OpenAI API.
   * This function is called by the constructor and should not be called directly.
   * @remarks
   * The `apiKey` is required by the library, but it is not used by Ollama.
   * The `baseURL` is the URL of the OpenAI API.
   */
  private initialize(): OpenAI {
    return new OpenAI({
      apiKey: this.config.apiKey, // requerido por la librería, aunque Ollama no lo use
      baseURL: this.config.baseURL,
    });
  }

  async sendMessage(message: string): Promise<AIResponse> {
    this.conversationHistory.push({role: "user", content: message});

    const response =  await this.call();

    this.conversationHistory.push({role: 'assistant', content: response.message});

    return response;
  }

    /**
   * Performs the actual API call to the AI model.
   * @returns A promise resolving to a structured AI response.
   */
  private async call(): Promise<AIResponse> {
    try {
      const response = await this.client.chat.completions.create({
        model: this.config.model,
        messages: this.conversationHistory as ChatCompletionMessageParam[],
        temperature: this.config.temperature ?? 0.7,
        max_tokens: this.config.maxTokens ?? 1024,
        tools: FUNCTIONS_CALL, // Your defined function tools
      });

      const responseMessage = response.choices[0]?.message;

      if (!responseMessage) {
        console.error("Invalid response structure from AI:", response);
        return { 
          message: "Error: Received an invalid response from the AI.",
          functionCalls: []
         };
      }
      
      const functionCalls = this.parseToolCalls(responseMessage);

      return {
        message: responseMessage.content || "",
        functionCalls: functionCalls 
      };

    } catch (error) {
      console.error("Error calling AI service:", error);
      return { message: `An error occurred while communicating with the AI. Details: ${error}`, functionCalls: [] };
    }
  }

    /**
   * Safely parses tool calls from the AI's response message.
   * @param message The message object from the OpenAI response.
   * @returns An array of parsed ToolCall objects.
   */
  private parseToolCalls(message: OpenAI.Chat.Completions.ChatCompletionMessage): ToolCall[] {
    if (!message.tool_calls) {
        return [];
    }

    return message.tool_calls
      .filter(toolCall => toolCall.type === "function")
      .map(toolCall => {
        try {
          const args = JSON.parse(toolCall.function.arguments);
          return {
            name: toolCall.function.name,
            args: args,
          };
        } catch (error) {
          console.error(`Error parsing arguments for function ${toolCall.function.name}:`, error);
          // Return null or a specific error object to filter out later if needed
          return null;
        }
      })
      .filter((call): call is ToolCall => call !== null); // Filter out any calls that failed to parse
  }


}
