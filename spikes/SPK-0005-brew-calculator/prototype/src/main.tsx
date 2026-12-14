import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrewCalculator } from "./BrewCalculator";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrewCalculator />
  </StrictMode>,
);
