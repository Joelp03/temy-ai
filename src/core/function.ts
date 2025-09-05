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
      description: 'Read the contents of a file',
      parameters: {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'Path to the file to read'
          }
        },
        required: ['path']
      }
    }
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
      description:
        "Use this ONLY when the user requests to MODIFY, TRANSFORM, TRANSLATE, SUMMARIZE, or REFACTOR a file's content. Do not use read/write directly for these cases.",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "The file to transform. If no path is specified, assume it's in the current directory.",
          },
          instruction: {
            type: "string",
            description:
              "What transformation to apply (e.g., 'Translate this to German', 'Summarize into three bullet points', 'Refactor the code to use async/await').",
          },
          outputPath: {
            type: "string",
            description:
              "Where to save the transformed file. If only a filename is given, save it in the current directory.",
          },
        },
        required: ["path", "instruction", "outputPath"],
      },
    },
  }
]