import type { AIProvider } from "../ai/ai-provider";
import type { FileManager } from "../file-manager";

export interface AICommandResult {
  success: boolean;
  message: string;
  data?: string;
}

interface ExecutionFunctionResult {
  message: string;
  content?: string;
}

export type AIMode = 'chat' | 'edit';


export class AICommandHandler {
  private aiService: AIProvider;
  private fileManager: FileManager;
  private currentMode: AIMode = 'chat';

  constructor(aiService: AIProvider, fileManager: FileManager) {
    this.aiService = aiService;
    this.fileManager = fileManager;

  }
  setMode(mode: AIMode): void {
    this.currentMode = mode;
  }

  getCurrentMode(): AIMode {
    return this.currentMode;
  }


  async processCommand(input: string): Promise<AICommandResult> {
    const trimmedInput = input.trim();

    try {
      if (trimmedInput.startsWith('/')) {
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
            allResults.push(`✅ ${functionResponse.message}\n${functionResponse.content || ''}`);
          } catch (error) {
            hasError = true;
            allResults.push(`❌ ${functionCall.name}: Error - ${error}`);
          }
        }


        return {
          success: !hasError,
          message: allResults.join('\n'),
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
        break;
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


  async executeFunction(functionName: string, args: Record<string, any>): Promise<ExecutionFunctionResult> {
    try {
      switch (functionName) {
        case "read":
          const content = await this.fileManager.read(args.path);
          return {
            message: `Read file: ${args.path}`,
            content: content
          };

        case "write":
          await this.fileManager.write(args.path, args.content);
          return {
            message: `File written: ${args.path}`
          };

        case "rm":
          await this.fileManager.rm(args.path);
          return {
            message: `File deleted: ${args.path}`
          };
        case "append":
          await this.fileManager.append(args.path, args.content);
          return {
            message: `Content appended to: ${args.path}`
          };
        case "mkdir":
          await this.fileManager.mkdir(args.path);
          return {
            message: `Directory created: ${args.path}`
          };
        case "processFile":
          return await this.processFile(args.path, args.instruction, args.outputPath);
        case "summarize":
          return await this.processFile(args.path, this.getInstruction(functionName, args), args.outputPath);
        case "refactor":
          return await this.processFile(args.path, this.getInstruction(functionName, args), args.outputPath);
        case "translate":
          return await this.processFile(args.path, this.getInstruction(functionName, args), args.outputPath);
        default:
          throw new Error(`Unknown function: ${functionName}`);
      }
    } catch (error) {
      console.error(`Error executing ${functionName}:`, error);
      throw error;
    }
  }

  private getInstruction(functionName: string, args: Record<string, any>): string {
    switch (functionName) {
      case 'summarize':
        return "Create a concise summary of this content";
      case 'refactor':
        return `Refactor this code: ${args.instruction}`;
      case 'translate':
        return `Translate this text to ${args.targetLanguage}`;
      default:
        return `Unknown instruction type for function ${functionName}`;
    }
  }


  /**
    * A generic function to process a file's content based on an instruction.
    * This one function can now handle translation, summarization, refactoring, and more.
    */
  private async processFile(path: string, instruction: string, outputPath: string): Promise<ExecutionFunctionResult> {
    try {
      // 1. Read the content of the source file
      const content = await this.fileManager.read(path);
      if (!content) {
        return {
          message: `Error: Could not read file at ${path}`
        }
      }

      // 2. Create a specific prompt for the AI
      const prompt = `${instruction}\n\nHere is the content:\n\n${content}`;

      // 3. Ask the AI to perform the instructed task
      const response = await this.aiService.sendMessage(prompt);

      // 4. Save the result to the output path
      if (this.currentMode == 'chat') {
        return {
          message: `📖 Analysis of '${path}'`,
          content: response.message
        }
      } else {
        await this.fileManager.write(outputPath, response.message);
        return {
          message: `Successfully processed '${path}' and saved the result to '${outputPath}'.`
        }
      }

    } catch (error) {
      return {
        message: `An error occurred during processing: ${error}`
      };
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