import { createRoot } from "react-dom/client";
import "@fontsource-variable/golos-text";
import "./index.css";
import App from "@/App";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element #root not found");
}

createRoot(rootElement).render(<App />);
