import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./styles/global.css";

const ROOT_ID = "root";
const root = document.getElementById(ROOT_ID);
if (!root) throw new Error(`#${ROOT_ID} missing in index.html`);

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
