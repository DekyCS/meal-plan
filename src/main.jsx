import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import MealPlan from "./MealPlan.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MealPlan />
  </StrictMode>
);
