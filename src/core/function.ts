export interface Function {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: object;
    required: string[];
  };
}

export interface FunctionCall {
  type: 'function';
  function: Function;
}

export const FUNCTIONS_CALL: FunctionCall[] = [
  {
    type: "function" as const,
    function: {
      name: "write",
      description: "Write a file",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string"
          },
          content: {
            type: "string"
          }
        },
        required: ["path", "content"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "read",
      description: "Read a file",
      parameters: {
        type: "object",
        properties: { path: { type: "string" } },
        required: ["path"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "rm",
      description: "Delete a file",
      parameters: {
        type: "object",
        properties: { path: { type: "string" } },
        required: ["path"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "append",
      description: "Append content to an existing file",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string"
          },
          content: {
            type: "string"
          }
        },
        required: ["path", "content"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "mkdir",
      description: "Create a directory",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string"
          },
        },
        required: ["path"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "processFile",
      description: "Reads a file, performs a specified transformation (like translation, summarization, or refactoring) on its content using an AI instruction, and writes the result to a new file. Use this for any task that involves modifying the content of a file.",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "The full path to the source file that needs to be processed."
          },
          instruction: {
            type: "string",
            description: "A clear, detailed instruction for the AI to perform on the file's content (e.g., 'Translate this to German', 'Summarize into three bullet points', 'Refactor the code to use async/await')."
          },
          outputPath: {
            type: "string",
            description: "The full path where the processed content should be saved."
          }
        },
        required: ["path", "instruction", "outputPath"]
      }
    }
  }
]