/** The tools of the app, each reachable at its own URL hash so a reload keeps it. */
export type ToolId = "photo" | "menu";

export const TOOLS: ReadonlyArray<Readonly<{ id: ToolId; label: string; hash: string }>> = [
  { id: "photo", label: "Desde foto", hash: "#foto" },
  { id: "menu", label: "Menú semanal", hash: "#menu" },
];

export const DEFAULT_TOOL: ToolId = "photo";

export const toolFromHash = (hash: string): ToolId => TOOLS.find((t) => t.hash === hash)?.id ?? DEFAULT_TOOL;
