import OpenAI from "openai";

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



    async sendMessage(message: string): Promise<string> {
        const response = await this.client.chat.completions.create({
            model: this.config.model,
            messages: [{ role: "user", content: message }],
            temperature: this.config.temperature,
            max_tokens: this.config.maxTokens
        })

        return response.choices[0]?.message?.content || "";
    }

}


// const client = new OpenAI({
//   apiKey: "ollama", // requerido por la librería, aunque Ollama no lo use
//   baseURL: "http://localhost:11434/v1",
// });

// const tools = [
//   {
//     type: "function" as const,
//     function: {
//       name: "getWeather",
//       description: "Get current weather in a given city",
//       parameters: {
//         type: "object",
//         properties: { city: { type: "string" } },
//         required: ["city"],
//       },
//     },
//   },
// ];

// // Simulación de una función que devuelve el clima
// async function getWeather(city: string): Promise<string> {
//   // Aquí podrías llamar a una API real como OpenWeather
//   return `The weather in ${city} is 20°C and sunny.`;
// }

// async function main() {
//   // 1️⃣ Primer paso: el modelo recibe la pregunta y las herramientas disponibles
//   const response = await client.chat.completions.create({
//     model: "gpt-oss:20b",
//     messages: [{ role: "user", content: "What's the weather in Berlin right now?" }],
//     tools,
//   });
