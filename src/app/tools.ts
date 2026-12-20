/** The tools of the app, each reachable at its own URL hash so a reload keeps it. */
export type ToolId = "catalog" | "photo";

export const TOOLS: ReadonlyArray<Readonly<{ id: ToolId; label: string; hash: string }>> = [
  { id: "catalog", label: "Desde ficha", hash: "#ficha" },
  { id: "photo", label: "Desde foto", hash: "#foto" },
];

export const DEFAULT_TOOL: ToolId = "catalog";

export const toolFromHash = (hash: string): ToolId => TOOLS.find((t) => t.hash === hash)?.id ?? DEFAULT_TOOL;
