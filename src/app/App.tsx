import { useEffect, useState } from "react";
import { CatalogTool } from "../features/catalog/ui/CatalogTool";
import { LineArtTool } from "../features/lineart/ui/LineArtTool";
import styles from "./App.module.css";
import { TOOLS, toolFromHash, type ToolId } from "./tools";

/** The shell: a tab per tool, chosen by the URL hash. */
export function App() {
  const [tool, setTool] = useState<ToolId>(() => toolFromHash(window.location.hash));
  useEffect(() => {
    const onHash = (): void => setTool(toolFromHash(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return (
    <>
      <nav className={styles.tabs}>
        {TOOLS.map((t) => (
          <a key={t.id} href={t.hash} aria-current={t.id === tool ? "page" : undefined}>
            {t.label}
          </a>
        ))}
      </nav>
      {tool === "catalog" ? <CatalogTool /> : <LineArtTool />}
    </>
  );
}
