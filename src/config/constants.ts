export const APP_NAME = "AI Arena";
export const APP_SUBTITLE = "MMA Prediction Lab";
export const APP_VERSION = "1.0.0";

export const ROUTES = {
  PREDICTIONS: "/",
  HISTORY: "/history",
  FIGHTERS: "/fighters",
  ADMIN: "/admin",
} as const;

export const PREDICTION_METHODS = [
  "KO/TKO",
  "Unanimous Decision",
  "Split Decision",
  "Submission",
  "TKO (Doctor Stoppage)",
] as const;

export const DIVISIONS = [
  "Flyweight",
  "Bantamweight",
  "Featherweight",
  "Lightweight",
  "Welterweight",
  "Middleweight",
  "Light Heavyweight",
  "Heavyweight",
  "Women's Strawweight",
  "Women's Flyweight",
  "Women's Bantamweight",
] as const;

export const UI = {
  SIDEBAR_WIDTH: "w-60",
  MAX_CONTENT_WIDTH: "max-w-7xl",
  CARD_RADIUS: "rounded-2xl",
  LOADING_DELAY_MS: 2500,
  MAX_FIGHTS_PER_CARD: 15,
} as const;

export const USE_MOCK_DATA = true; // Set to false when backend is ready

/**
 * BACKEND INTEGRATION POINT
 * Endpoint: GET /api/models
 * Expected response: { models: AIModel[] }
 * Replace DEFAULT_MODELS with API call on backend integration.
 */
export const DEFAULT_MODELS = [
  { id: "gpt4", name: "GPT-4.1", active: true, memoryLimit: 50, version: "4.1-2025" },
  { id: "claude", name: "Claude Sonnet 4", active: true, memoryLimit: 50, version: "sonnet-4" },
  { id: "alpha", name: "Persona Alpha", active: true, memoryLimit: 30, version: "1.2.0" },
  { id: "beta", name: "Persona Beta", active: false, memoryLimit: 30, version: "0.9.1" },
  { id: "gemini", name: "Gemini Ultra", active: true, memoryLimit: 40, version: "ultra-2025" },
] as const;
