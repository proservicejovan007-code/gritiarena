import { create } from "zustand";
import type { Fight, ModelPrediction, AIModel } from "@/types";
import { api } from "@/services/api";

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
  loadFullCard: () => Promise<void>;
  runArena: () => Promise<void>;
  resetArena: () => void;

  // Admin — Models
  models: AIModel[];
  fetchModels: () => Promise<void>;
  toggleModelActive: (id: string) => void;
  updateMemoryLimit: (id: string, limit: number) => void;
}

export const useArenaStore = create<ArenaState>((set, get) => ({
  // Predictions state
  eventName: "",
  eventDate: undefined,
  selectedModelIds: ["gpt4", "claude"],
  fights: [{ id: "1", fighterA: "", fighterB: "" }],
  isRunning: false,
  results: [],
  runId: "",

  // Actions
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

  loadFullCard: async () => {
    // In a real app this might come from an external event API
    // For now we use the mock full card via API service (or direct mock if needed)
    // But to prove wiring, let's pretend we fetch it or just use the local mock via helper
    // API doesn't expose "getFullCard" yet.
    // We'll stick to the logic that was there but maybe move it to API later.
    // For now, re-implement using import? No, let's keep it simple.
    // If I removed MOCK_FULL_CARD import, I need to get it back or fetch it.
    // I'll import it from mock data directly for this helper action since it's just a UI helper.
    const { MOCK_FULL_CARD } = await import("@/data/mock");
    set({
      eventName: "UFC 300: Pereira vs. Hill",
      eventDate: new Date("2024-04-13"),
      fights: MOCK_FULL_CARD.map((f, i) => ({
        id: `lfc-${i}`,
        fighterA: f.a,
        fighterB: f.b,
      })),
    });
  },

  runArena: async () => {
    set({ isRunning: true, results: [] });
    const { eventName, selectedModelIds } = get();

    // Simulate API call for each model
    // In v1 "In-Process", we trigger one batch per model.
    try {
      const promises = selectedModelIds.map(modelId =>
        api.arena.runBatch(eventName, modelId, "latest-prompt")
      );

      await Promise.all(promises);

      // Poll for results? Or just wait mock delay?
      // Since api.arena.runBatch waits 1s in mock mode, we are good.
      // But we need to Fetch results.
      // For wiring demo, let's fetch history to get "Latest" results.
      const history = await api.arena.getHistory();
      // Mock logic: pick the first event's predictions as "current" results
      if (history.length > 0) {
        set({ results: history[0].predictions || [] });
      }

      set({ runId: `run-${Date.now().toString(36)}` });
    } catch (err) {
      console.error("Arena run failed", err);
    } finally {
      set({ isRunning: false });
    }
  },

  resetArena: () => set({
    eventName: "",
    eventDate: undefined,
    fights: [{ id: "1", fighterA: "", fighterB: "" }],
    results: [],
  }),

  // Admin
  models: [],
  fetchModels: async () => {
    const models = await api.admin.getModels();
    set({ models });
  },

  toggleModelActive: (id) =>
    set((s) => ({
      models: s.models.map((m) => (m.id === id ? { ...m, active: !m.active } : m)),
    })),

  updateMemoryLimit: (id, limit) =>
    set((s) => ({
      models: s.models.map((m) => (m.id === id ? { ...m, memoryLimit: limit } : m)),
    })),
}));
