import chalk from "chalk";
import type { AIProvider } from "../ai/ai-provider";
import type { FileManager } from "../file-manager";

export interface CommandResult {
  success: boolean;
  message: string;
  data?: any;
}

export class CommandHandler {
  private aiService: AIProvider;
  private fileManager: FileManager;

  constructor(aiService: AIProvider, fileManager: FileManager) {
    this.aiService = aiService;
    this.fileManager = fileManager;
  }

  async processCommand(input: string): Promise<CommandResult> {
    const trimmedInput = input.trim();

      // message to AI 
    try {
      const response = await this.aiService.sendMessage(trimmedInput);
      if(response.functionCalls) {
        for(const functionCall of response.functionCalls) {
          const functionResponse = await this.executeFunction(functionCall.name, functionCall.args);
          return {
            success: true,
            message: functionResponse
          };
        }
      }
      return {
        success: true,
        message: response.response
      };
    } catch (error) {
      return {
        success: false,
        message: `Error processing with AI: ${error}`
      };
    }
  }

  async executeFunction(functionName: string, args: Record<string, any>) {
    console.log("Executing function", functionName, args);
     switch(functionName) {
      case "read":
        return this.fileManager.readFile(args.filename);
      case "write":
        this.fileManager.write(args.path, args.content);
        return "File written successfully";
      case "rm":
        this.fileManager.delete(args.path);
        return "File deleted successfully";
     default:
        return "Unknown function";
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