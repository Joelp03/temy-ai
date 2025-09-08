# TemyAI - Terminal AI Assistant

A powerful terminal-based AI assistant that combines natural language processing with file operations. TemyAI provides an interactive command-line interface for AI-powered file management, code analysis, translation, and content transformation.

## Features

### 🤖 AI-Powered Operations
- **Natural Language Processing**: Communicate with AI using plain English
- **File Operations**: Read, write, append, delete files and create directories
- **Code Analysis**: Analyze and refactor code with AI assistance
- **Content Transformation**: Translate, summarize, and process text files
- **Multi-modal AI Engine**: Powered by GPT-OSS:20B model

### 🎯 Core Capabilities
- **File Management**: Complete CRUD operations on files and directories
- **Code Refactoring**: Improve code structure, readability, and performance
- **Translation**: Translate content between different languages
- **Summarization**: Create concise summaries of documents
- **Interactive Chat**: Two modes - Chat (read-only) and Edit (full operations)

### 🛠️ Dual Operating Modes
- **Chat Mode**: Read-only operations, analysis, and explanations
- **Edit Mode**: Full file operations including create, modify, and delete

## Installation

### Prerequisites
- [Bun](https://bun.sh) runtime (v1.2.15 or later)
- [Ollama](https://ollama.ai) running locally (or compatible OpenAI API endpoint)

### Setup

1. **Clone and install dependencies:**
```bash
git clone 
cd temy-ai https://github.com/Joelp03/temy-ai.git
bun install
```

2. **Configure environment:**
```bash
cp .env.example .env
```

3. **Edit `.env` with your settings:**
```env
API_KEY="ollama"
BASE_URL="http://localhost:11434/v1"
MODEL="gpt-oss:20b"
```

4. **Start TemyAI:**
```bash
bun run dev
```

## Usage

### Quick Start Examples

```bash
# Read file content
read content of the file example.txt

# Translate documents
translate example.txt into Spanish

# Summarize content
summarize document.md into key points

# Refactor code
refactor code.js to improve readability

# Create new files
write a hello world program in Python to hello.py
```

### System Commands

| Command            | Description                           |
| ------------------ | ------------------------------------- |
| `/pwd`             | Show current directory                |
| `/chat`            | Switch to Chat mode (read-only)       |
| `/edit`            | Switch to Edit mode (full operations) |
| `/help`            | Show available commands               |
| `/exit` or `/quit` | Exit TemyAI                           |

### AI Functions

TemyAI supports these AI-powered functions:

- **`read`** - Read file contents
- **`write`** - Create or overwrite files
- **`append`** - Add content to existing files
- **`rm`** - Delete files
- **`mkdir`** - Create directories
- **`processFile`** - Generic file transformation
- **`summarize`** - Create content summaries
- **`refactor`** - Improve code structure
- **`translate`** - Translate to different languages

## Architecture

### Project Structure
```
src/
├── core/
│   ├── ai/
│   │   └── ai-provider.ts      # OpenAI/Ollama integration
│   ├── command/
│   │   └── command.ts          # Command processing logic
│   ├── config.ts               # Configuration management
│   ├── file-manager.ts         # File system operations
│   └── function.ts             # AI function definitions
├── ui/
│   └── temy-ai.ts             # Terminal interface
└── index.ts                   # Application entry point
```

### Key Components

- **AIProvider**: Handles communication with AI models (OpenAI/Ollama)
- **FileManager**: Manages all file system operations
- **AICommandHandler**: Processes user commands and executes AI functions
- **TemyAI**: Terminal user interface with readline integration

## Configuration

### Environment Variables

| Variable   | Description            | Example                       |
| ---------- | ---------------------- | ----------------------------- |
| `API_KEY`  | API key for AI service | `"ollama"`                    |
| `BASE_URL` | AI service endpoint    | `"http://localhost:11434/v1"` |
| `MODEL`    | AI model to use        | `"gpt-oss:20b"`               |

### AI Configuration

The AI provider supports these parameters:
- **Temperature**: 0 (deterministic responses)
- **Max Tokens**: 2048
- **Function Calling**: Enabled for file operations

## Development

### Scripts

```bash
# Start development server
bun run dev

```

### Dependencies

**Runtime:**
- `openai` - AI model integration
- `chalk` - Terminal colors
- `inquirer` - Interactive prompts
- `ora` - Loading spinners
- `fs-extra` - Enhanced file operations
- `dotenv` - Environment configuration

**Development:**
- `@types/bun` - Bun type definitions
- `typescript` - TypeScript support

## Examples

### File Operations
```bash
# Create a new file
write "Hello, World!" to greeting.txt

# Read and analyze code
read and explain the code in src/index.ts

# Backup and modify
read config.json, then write an updated version to config-new.json
```

### Content Processing
```bash
# Translate documentation
translate README.md to Spanish and save as README-es.md

# Summarize long documents
summarize research-paper.txt into bullet points

# Refactor code
refactor legacy-code.js to use modern ES6+ features
```

### Interactive Workflow
```bash
# Switch to edit mode for file modifications
/edit

# Process multiple files
translate all .md files in docs/ to French

# Switch back to chat mode for analysis
/chat

# Analyze without modifying
explain the architecture of this codebase
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is private and not licensed for public use.

## Support

For issues and questions, please create an issue in the repository.
