import chalk from "chalk";
import type { AIProvider } from "../ai/ai-provider";
import type { FileManager } from "../file-manager";

export interface AICommandResult {
  success: boolean;
  message: string;
  data?: any;
}

export class AICommandHandler {
  private aiService: AIProvider;
  private fileManager: FileManager;

  constructor(aiService: AIProvider, fileManager: FileManager) {
    this.aiService = aiService;
    this.fileManager = fileManager;
  }

  async processCommand(input: string): Promise<AICommandResult> {
    const trimmedInput = input.trim();

    try {
      if(trimmedInput.startsWith('/')) {
        return this.processSystemCommand(trimmedInput);
      }
      // message to AI 
      const response = await this.aiService.sendMessage(trimmedInput);
      if (response.functionCalls.length > 0) {
        for (const functionCall of response.functionCalls) {
          const functionResponse = await this.executeFunction(functionCall.name, functionCall.args);
          return {
            success: true,
            message: functionResponse
          };
        }
      }
      return {
        success: true,
        message: response.message
      };
    } catch (error) {
      return {
        success: false,
        message: `Error processing with AI: ${error}`
      };
    }
  }

  async processSystemCommand(input: string) {
    const parts = input.slice(1).split(' ');
    const cmd = parts[0]?.toLowerCase();
    const args = parts.slice(1);

    switch (cmd) {
      case 'pwd':
        return {
          success: true,
          message: `Current directory: ${this.fileManager.getCurrentDirectory()}`
        };
      case 'exit':
      case 'quit':
        process.exit(0);
      default:
        return {
          success: false,
          message: `Unrecognized command: ${cmd}. Use '/help' for a list of commands.`
        };
    }
  }


  async executeFunction(functionName: string, args: Record<string, any>): Promise<any> {
    console.log(`Executing function: ${functionName} with args: ${JSON.stringify(args)}`);
    switch (functionName) {
      case "read":
        return this.fileManager.read(args.path);
      case "write":
        return this.fileManager.write(args.path, args.content);
      case "rm":
        return this.fileManager.rm(args.path);
      case "append":
        return this.fileManager.append(args.path, args.content);
      case "mkdir":
        return this.fileManager.mkdir(args.path);
      case "processFile":
        return this.processFile(args.path, args.instruction, args.outputPath);
      default:
        return "Unknown function";
    }
  }


  /**
    * A generic function to process a file's content based on an instruction.
    * This one function can now handle translation, summarization, refactoring, and more.
    */
  private async processFile(path: string, instruction: string, outputPath: string): Promise<string> {
    try {
      // 1. Read the content of the source file
      const content = await this.fileManager.read(path);
      if (!content) {
        return `Error: Could not read file at ${path}`;
      }

      // 2. Create a specific prompt for the AI
      const prompt = `${instruction}\n\nHere is the content:\n\n${content}`;
      console.log("Prompt:", prompt);

      // 3. Ask the AI to perform the instructed task
      const response = await this.aiService.sendMessage(prompt);
      console.log("Response:", response);

      // 4. Save the result to the output path
      await this.fileManager.write(outputPath, response.message);

      return `Successfully processed '${path}' and saved the result to '${outputPath}'.`;

    } catch (error) {
      return `An error occurred during processing: ${error}`;
    }
  }


  private formatHistory(history: any[]): string {
    if (history.length === 0) {
      return 'No messages in history.';
    }

    return history.map((msg, index) => {
      const timestamp = msg.timestamp ? new Date(msg.timestamp).toLocaleString() : 'No date';
      const role = msg.role === 'user' ? '👤 User' : '🤖 AI';
      const content = msg.content.substring(0, 100) + (msg.content.length > 100 ? '...' : '');

      return `${index + 1}. [${timestamp}] ${role}: ${content}`;
    }).join('\n');
  }
}