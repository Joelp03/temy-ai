import type { AIConfig } from "./ai/ai-provider";

export const config: AIConfig = {
    apiKey: process.env.API_KEY!, // required by the library, although Ollama doesn't use it
    baseURL: process.env.BASE_URL!,
    model: process.env.MODEL!,
    temperature: 0,
    maxTokens: 2048
}