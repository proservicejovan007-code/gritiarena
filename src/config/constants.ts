export const APP_NAME = "AI Arena";
export const APP_SUBTITLE = "MMA Prediction Lab";

export const ROUTES = {
  PREDICTIONS: "/",
  HISTORY: "/history",
  FIGHTERS: "/fighters",
  ADMIN: "/admin",
} as const;

export const NAV_ITEMS = [
  { title: "Predictions", path: ROUTES.PREDICTIONS, icon: "Crosshair" },
  { title: "History", path: ROUTES.HISTORY, icon: "ScrollText" },
  { title: "Fighter Profiles", path: ROUTES.FIGHTERS, icon: "Users" },
  { title: "Admin", path: ROUTES.ADMIN, icon: "Settings" },
] as const;

// TODO: Replace with backend model registry endpoint
export const DEFAULT_MODELS = [
  { id: "gpt4", name: "GPT-4.1", active: true, memoryLimit: 50, version: "4.1-2025" },
  { id: "claude", name: "Claude Sonnet 4", active: true, memoryLimit: 50, version: "sonnet-4" },
  { id: "alpha", name: "Persona Alpha", active: true, memoryLimit: 30, version: "1.2.0" },
  { id: "beta", name: "Persona Beta", active: false, memoryLimit: 30, version: "0.9.1" },
] as const;
