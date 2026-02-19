import { create } from "zustand";
import type { Fight, ModelPrediction, AIModel } from "@/types";
import { DEFAULT_MODELS } from "@/config/constants";
import { MOCK_FIGHTERS, MOCK_FULL_CARD } from "@/data/mock";

interface ArenaState {
  // Predictions
  eventName: string;
  eventDate: Date | undefined;
  selectedModelIds: string[];
  fights: Fight[];
  isRunning: boolean;
  results: ModelPrediction[];
  runId: string;

  // Actions — Predictions
  setEventName: (name: string) => void;
  setEventDate: (date: Date | undefined) => void;
  toggleModel: (id: string) => void;
  addFight: () => void;
  removeFight: (id: string) => void;
  updateFight: (id: string, field: "fighterA" | "fighterB", value: string) => void;
  loadFullCard: () => void;
  setIsRunning: (running: boolean) => void;
  setResults: (results: ModelPrediction[]) => void;
  generateRunId: () => void;

  // Admin — Models
  models: AIModel[];
  toggleModelActive: (id: string) => void;
  updateMemoryLimit: (id: string, limit: number) => void;
}

export const useArenaStore = create<ArenaState>((set) => ({
  // Predictions state
  eventName: "",
  eventDate: undefined,
  selectedModelIds: ["gpt4", "claude"],
  fights: [{ id: "1", fighterA: "", fighterB: "" }],
  isRunning: false,
  results: [],
  runId: `run-${Date.now().toString(36)}`,

  // Predictions actions
  setEventName: (name) => set({ eventName: name }),
  setEventDate: (date) => set({ eventDate: date }),
  toggleModel: (id) =>
    set((s) => ({
      selectedModelIds: s.selectedModelIds.includes(id)
        ? s.selectedModelIds.filter((m) => m !== id)
        : [...s.selectedModelIds, id],
    })),
  addFight: () =>
    set((s) => ({
      fights: [...s.fights, { id: String(Date.now()), fighterA: "", fighterB: "" }],
    })),
  removeFight: (id) =>
    set((s) => ({
      fights: s.fights.filter((f) => f.id !== id),
    })),
  updateFight: (id, field, value) =>
    set((s) => ({
      fights: s.fights.map((f) => (f.id === id ? { ...f, [field]: value } : f)),
    })),
  loadFullCard: () =>
    set({
      fights: MOCK_FULL_CARD.map((f, i) => ({
        id: `lfc-${i}`,
        fighterA: f.a,
        fighterB: f.b,
      })),
    }),
  setIsRunning: (running) => set({ isRunning: running }),
  setResults: (results) => set({ results }),
  generateRunId: () => set({ runId: `run-${Date.now().toString(36)}` }),

  // Admin — Models
  models: DEFAULT_MODELS.map((m) => ({ ...m })),
  toggleModelActive: (id) =>
    set((s) => ({
      models: s.models.map((m) => (m.id === id ? { ...m, active: !m.active } : m)),
    })),
  updateMemoryLimit: (id, limit) =>
    set((s) => ({
      models: s.models.map((m) => (m.id === id ? { ...m, memoryLimit: limit } : m)),
    })),
}));
