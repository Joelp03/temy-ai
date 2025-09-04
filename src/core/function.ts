export interface Function {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: object;
    required: string[];
  };
}

export interface  FunctionCall {
  type: 'function';
  function: Function;
}

export const FUNCTIONS_CALL : FunctionCall[] = [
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
];

