import chalk from "chalk";
import * as readline from 'readline';
import { AIProvider, type AIConfig } from "../core/ai/ai-provider";
import { FileManager } from "../core/file-manager";
import { AICommandHandler, type AIMode } from "../core/command/command";
import ora from "ora";
import { config } from "../core/config";



export class TemyAI {
  private aiProvider: AIProvider;
  private fileManager: FileManager;
  private commandHandler: AICommandHandler;
  private rl: readline.Interface;
  private currentMode: AIMode = 'chat';


  constructor() {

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

    // pause the readline interface
    this.rl.pause();
    try {
      if (input.startsWith('/')) {
        const result = await this.processSystemCommand(input);
        if (result.success) {
          this.displayResponse(result.message);
        } else {
          this.displayError(result.message);
        }
        return;
      }

      const spinner = ora({
        text: chalk.gray("Thinking..."),
        spinner: 'dots',
        hideCursor: false,
        isEnabled: true,
        stream: process.stdout
      }).start();

      const result = await this.commandHandler.processCommand(input);

      spinner.stop();

      // display result
      if (result.success) {
        this.displayResponse(result.message);
      } else {
        this.displayError(result.message);
      }

    } catch (error) {
      process.stdout.write('\r\x1b[K');
      this.displayError(`Unexpected error: ${error}`);
    } finally {
      // resume the readline interface
      this.rl.resume();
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
      case 'chat':
        this.switchMode('chat');
        return {
          success: true,
          message: 'Switched to CHAT mode'
        };
      case 'edit':
        this.switchMode('edit');
        return {
          success: true,
          message: 'Switched to EDIT mode'
        };
      case 'exit':
      case 'quit':
        console.log(chalk.yellow('\nSee you later! 👋'));
        process.exit(0);
      default:
        return {
          success: false,
          message: `Unrecognized command: ${cmd}. Use '/help' for a list of commands.`
        };
    }
  }
  private switchMode(mode: AIMode): void {
    const previousMode = this.currentMode;
    this.currentMode = mode;
    this.commandHandler.setMode(mode);

    if (mode === 'chat') {
      console.log(chalk.blue('🗨️  Switched to CHAT mode'));
      console.log(chalk.gray('   • Read-only operations'));
      console.log(chalk.gray('   • Analysis and explanations'));
      console.log(chalk.gray('   • No file modifications'));
      if (previousMode === 'edit') {
        console.log(chalk.yellow('   ⚠️  File editing disabled'));
      }
    } else {
      console.log(chalk.green('✏️  Switched to EDIT mode'));
      console.log(chalk.gray('   • Full file operations enabled'));
      console.log(chalk.gray('   • Create, modify, and delete files'));
      console.log(chalk.gray('   • Transform and export content'));
      if (previousMode === 'chat') {
        console.log(chalk.green('   ✅ File editing enabled'));
      }
    }
    console.log();
  }

  /**
   * Logs a message to the console as an AI response.
   *
   * @param message The message to display as the AI response.
   */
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

    console.log(chalk.hex('#C586C0').bold(`
  ████████╗███████╗███╗   ███╗██╗   ██╗ █████╗ ██╗
  ╚══██╔══╝██╔════╝████╗ ████║╚██╗ ██╔╝██╔══██╗██║
     ██║   █████╗  ██╔████╔██║ ╚████╔╝ ███████║██║
     ██║   ██╔══╝  ██║╚██╔╝██║  ╚██╔╝  ██╔══██║██║
     ██║   ███████╗██║ ╚═╝ ██║   ██║   ██║  ██║██║
     ╚═╝   ╚══════╝╚═╝     ╚═╝   ╚═╝   ╚═╝  ╚═╝╚═╝
  `));

    console.log(chalk.hex('#C586C0').bold(`               Terminal AI Assistant`));
    console.log();

    // Current directory and status - LazyVim style
    console.log(chalk.hex('#569CD6')('  📁 ') + chalk.white(this.fileManager.getCurrentDirectory()));
    console.log(chalk.hex('#4EC9B0')('  🤖 ') + chalk.white('GPT-OSS:20B • Multi-modal AI Engine'));
    console.log();

    // Capabilities in LazyVim's clean style
    console.log(chalk.hex('#DCDCAA')('  🎯 Capabilities'));
    console.log(chalk.hex('#9CDCFE')('    • ') + chalk.white('Natural Language Processing'));
    console.log(chalk.hex('#9CDCFE')('    • ') + chalk.white('File Operations (read/write/append/rm/mkdir)'));
    console.log(chalk.hex('#9CDCFE')('    • ') + chalk.white('Code Refactoring & Analysis'));
    console.log(chalk.hex('#9CDCFE')('    • ') + chalk.white('Translation & Summarization'));
    console.log();

    // Quick examples - LazyVim style
    console.log(chalk.hex('#D7BA7D')('  💡 Quick Start'));
    console.log(chalk.hex('#CE9178')('    • ') + chalk.white('read content of the file example.txt'));
    console.log(chalk.hex('#CE9178')('    • ') + chalk.white('translate example.txt into Spanish'));
    console.log(chalk.hex('#CE9178')('    • ') + chalk.white('summarize document.md into key points'));
    console.log(chalk.hex('#CE9178')('    • ') + chalk.white('refactor code.js to improve readability'));
    console.log();


    // Commands help
    console.log(chalk.hex('#C586C0')('  ⌨️  Commands'));
    console.log(chalk.hex('#DCDAAA')('    /pwd     ') + chalk.white('Show current directory'));
    console.log(chalk.hex('#DCDCAA')('    /chat    ') + chalk.white('Switch to CHAT mode'));
    console.log(chalk.hex('#DCDCAA')('    /edit    ') + chalk.white('Switch to EDIT mode'));
    console.log(chalk.hex('#DCDCAA')('    /help    ') + chalk.white('Show available commands'));
    console.log(chalk.hex('#DCDCAA')('    /clear   ') + chalk.white('Clear conversation'));
    console.log(chalk.hex('#DCDCAA')('    /exit    ') + chalk.white('Exit TemyAI'));
    console.log();

    // Status line - LazyVim style bottom bar
    this.displayStatus();

  }

  private displayStatus() {
    console.log(
      chalk.bgHex('#264F78').white.bold(` TemyAI `) +
      chalk.bgHex('#3C3C3C').hex('#9CDCFE')(` ${this.currentMode}`) +
      chalk.bgHex('#3C3C3C').white(` ${this.fileManager.getCurrentDirectory()} `) +
      chalk.bgHex('#569CD6').black(`${config.model} `)
    );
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