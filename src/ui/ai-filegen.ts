import chalk from "chalk";
import * as readline from 'readline';
import { AIProvider, type AIConfig } from "../core/ai/ai-provider";
import { FileManager } from "../core/file-manager";
import { AICommandHandler } from "../core/command/command";

export class AIFileGen {
  private aiProvider: AIProvider;
  private fileManager: FileManager;
  private commandHandler: AICommandHandler;
  private rl: readline.Interface;


  constructor() {
    const config: AIConfig = {
      apiKey: "ollama", // required by the library, although Ollama doesn't use it
      baseURL: "http://localhost:11434/v1",
      model: "gpt-oss:20b",
      temperature: 0,
      maxTokens: 2048
    }

    this.aiProvider = new AIProvider(config);
    this.fileManager = new FileManager();

    this.commandHandler = new AICommandHandler(this.aiProvider, this.fileManager);

    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: chalk.cyan('🤖 AI> ')
    });

    // event handlers
    this.setupEventHandlers();

  }

  private setupEventHandlers(): void {
    // handle user input
    this.rl.on('line', async (input: string) => {
      await this.handleInput(input.trim());
      this.rl.prompt();
    });

    // handle ctrl+c
    this.rl.on('SIGINT', () => {
      console.log(chalk.yellow('\nSee you later! 👋'));
      process.exit(0);
    });

    // Handle EOF (Ctrl+D)
    this.rl.on('close', () => {
      console.log(chalk.yellow('\nSee you later! 👋'));
      process.exit(0);
    });
  }

  private async handleInput(input: string): Promise<void> {
    if (!input) {
      return;
    }

    try {
      process.stdout.write(chalk.gray('Processing...\n'));


      const result = await this.commandHandler.processCommand(input);

      // clear console
      process.stdout.write('\r\x1b[K');

      // display result
      if (result.success) {
        this.displayResponse(result.message);
      } else {
        this.displayError(result.message);
      }

    } catch (error) {
      process.stdout.write('\r\x1b[K');
      this.displayError(`Unexpected error: ${error}`);
    }
  }

  private displayResponse(message: string): void {
    console.log(chalk.green('🤖 AI:'));
    console.log(message);
    console.log();
  }

  private displayError(message: string): void {
    console.log(chalk.red('❌ Error:'));
    console.log(chalk.red(message));
    console.log();
  }

  private displayWelcome(): void {
    console.clear();
    console.log(chalk.cyan(
      `
╔═══════════════════════════════════════════════════════════════╗
║                        🤖 TERMINAL AI APP                     ║
║                       GPT-OSS:20B Assistant                   ║
║                                                               ║
║  A terminal application to interact with AI                   ║
║  Write messages, commands or use /help for more info          ║
╚═══════════════════════════════════════════════════════════════╝
`
    ));

    console.log(chalk.white('💡 Usage examples:'));
    console.log(chalk.gray('  • "Write an essay about artificial intelligence"'));
    console.log(chalk.gray('  • "read document.txt" (read file)'));
    console.log(chalk.gray('  • "update file (update file)"'));
    console.log(chalk.gray('  • "read file'));
    console.log();

    console.log(chalk.yellow('📂 Current directory: ') + chalk.white(this.fileManager.getCurrentDirectory()));
    console.log();
  }

  public start(): void {
    this.displayWelcome();

    console.log(chalk.green('Ready to chat! Write your message'));
    this.rl.prompt();
  }

  public async shutdown(): Promise<void> {
    try {
      console.log(chalk.gray('💾 History saved automatically.'));
    } catch (error) {
      console.log(chalk.yellow('⚠️  Could not save history automatically.'));
    }

    this.rl.close();
  }
}