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
        let allResults = [];
        let hasError = false;
        
        for (const functionCall of response.functionCalls) {
          try {
            const functionResponse = await this.executeFunction(functionCall.name, functionCall.args);
            allResults.push(`✅ ${functionCall.name}: ${functionResponse}`);
          } catch (error) {
            hasError = true;
            allResults.push(`❌ ${functionCall.name}: Error - ${error}`);
          }
        }
        
        return {
          success: !hasError,
          message: allResults.join('\n')
        };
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
    
    try {
      switch (functionName) {
        case "read":
          if (!args.path) {
            throw new Error("Path is required for read operation");
          }
          return await this.fileManager.read(args.path);
        case "write":
          if (!args.path || args.content === undefined) {
            throw new Error("Path and content are required for write operation");
          }
          return await this.fileManager.write(args.path, args.content);
        case "rm":
          if (!args.path) {
            throw new Error("Path is required for delete operation");
          }
          return await this.fileManager.rm(args.path);
        case "append":
          if (!args.path || args.content === undefined) {
            throw new Error("Path and content are required for append operation");
          }
          return await this.fileManager.append(args.path, args.content);
        case "mkdir":
          if (!args.path) {
            throw new Error("Path is required for mkdir operation");
          }
          return await this.fileManager.mkdir(args.path);
        case "processFile":
          if (!args.path || !args.instruction || !args.outputPath) {
            throw new Error("Path, instruction, and outputPath are required for processFile operation");
          }
          return await this.processFile(args.path, args.instruction, args.outputPath);
        case "summarize":
          if (!args.path) {
            throw new Error("Path is required for summarize operation");
          }
          const summaryOutputPath = args.outputPath || this.generateOutputPath(args.path, 'summary', 'txt');
          return await this.processFile(args.path, "Create a concise summary of this content", summaryOutputPath);
        case "refactor":
          if (!args.path || !args.instruction) {
            throw new Error("Path and instruction are required for refactor operation");
          }
          const refactorOutputPath = args.outputPath || this.generateOutputPath(args.path, 'refactored');
          return await this.processFile(args.path, `Refactor this code: ${args.instruction}`, refactorOutputPath);
        case "translate":
          if (!args.path || !args.targetLanguage) {
            throw new Error("Path and targetLanguage are required for translate operation");
          }
          const translateOutputPath = args.outputPath || this.generateOutputPath(args.path, 'translated');
          return await this.processFile(args.path, `Translate this text to ${args.targetLanguage}`, translateOutputPath);
        default:
          throw new Error(`Unknown function: ${functionName}`);
      }
    } catch (error) {
      console.error(`Error executing ${functionName}:`, error);
      throw error;
    }
  }


  /**
    * A generic function to process a file's content based on an instruction.
    * This one function can now handle translation, summarization, refactoring, and more.
    */
  private async processFile(path: string, instruction: string, outputPath: string): Promise<string> {
    console.log(`Processing file: ${path} with instruction: ${instruction} and output path: ${outputPath}`);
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

  private generateOutputPath(inputPath: string, suffix: string, extension?: string): string {
    const pathParts = inputPath.split('.');
    const baseName = pathParts[0];
    const originalExt = pathParts.length > 1 ? pathParts[pathParts.length - 1] : '';
    
    if (extension) {
      return `${baseName}_${suffix}.${extension}`;
    } else if (originalExt) {
      return `${baseName}_${suffix}.${originalExt}`;
    } else {
      return `${baseName}_${suffix}`;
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