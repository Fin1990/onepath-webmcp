type ModelContextTool = {
  name: string;
  title?: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
    untrustedContentHint?: boolean;
  };
  execute: (
    input: Record<string, unknown>,
    options: { signal: AbortSignal },
  ) => Promise<unknown> | unknown;
};

interface Document {
  modelContext?: {
    registerTool: (
      tool: ModelContextTool,
      options?: { signal?: AbortSignal; exposedTo?: string[] },
    ) => Promise<void>;
    getTools?: () => Promise<Array<{ name: string; description: string }>>;
  };
}
