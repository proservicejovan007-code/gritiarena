import { create } from "zustand";
import type { Fight, ModelPrediction, AIModel } from "@/types";
import { api } from "@/services/api";

interface ArenaState {
  // Events
  events: any[];
  currentEventId: string | null;
  currentEventName: string;
  loadingEvents: boolean;

  // Fights
  fights: Fight[];
  loadingFights: boolean;

  // Predictions (current event)
  predictions: ModelPrediction[];
  loadingPredictions: boolean;

  // History (all past events)
  history: any[];
  loadingHistory: boolean;

  // Models + prompts (for run selector)
  models: AIModel[];
  prompts: any[];
  selectedModelId: string | null;
  selectedPromptId: string | null;
  loadingModels: boolean;

  // Run state
  isRunning: boolean;
  runId: string;

  // Actions — Events
  fetchEvents: () => Promise<void>;
  setCurrentEventId: (id: string) => void;
  setCurrentEventName: (name: string) => void;
  clearEventData: () => void;

  // Actions — Fights
  fetchFights: (eventId: string) => Promise<void>;

  // Actions — Predictions
  fetchPredictions: (eventId: string) => Promise<void>;
  runArena: (eventId: string, modelId: string, promptId: string) => Promise<void>;

  // Actions — History
  fetchHistory: () => Promise<void>;

  // Actions — Models + Prompts
  fetchModels: () => Promise<void>;
  fetchPrompts: (modelId?: string) => Promise<void>;
  setSelectedModelId: (id: string) => void;
  setSelectedPromptId: (id: string) => void;

  // Admin
  toggleModelActive: (id: string) => void;
  updateMemoryLimit: (id: string, limit: number) => void;

  // Reset
  resetArena: () => void;
}

export const useArenaStore = create<ArenaState>((set, get) => ({
  // Initial state
  events: [],
  currentEventId: null,
  currentEventName: "",
  loadingEvents: false,
  fights: [],
  loadingFights: false,
  predictions: [],
  loadingPredictions: false,
  history: [],
  loadingHistory: false,
  models: [],
  prompts: [],
  selectedModelId: null,
  selectedPromptId: null,
  loadingModels: false,
  isRunning: false,
  runId: "",

  // ── Events ──────────────────────────────────────────────────────────────────

  fetchEvents: async () => {
    set({ loadingEvents: true });
    try {
      const events = await api.arena.getEvents();
      set({ events, loadingEvents: false });
    } catch (error) {
      console.error("Failed to fetch events:", error);
      set({ loadingEvents: false });
    }
  },

  setCurrentEventId: (id) => set({ currentEventId: id }),
  setCurrentEventName: (name) => set({ currentEventName: name }),
  clearEventData: () => set({ fights: [], predictions: [] }),

  // ── Fights ───────────────────────────────────────────────────────────────────

  fetchFights: async (eventId) => {
    set({ loadingFights: true });
    try {
      const fights = await api.arena.getFightsByEvent(eventId);
      set({ fights, loadingFights: false });
    } catch (error) {
      console.error("Failed to fetch fights:", error);
      set({ loadingFights: false });
    }
  },

  // ── Predictions ───────────────────────────────────────────────────────────────

  fetchPredictions: async (eventId) => {
    set({ loadingPredictions: true });
    try {
      const predictions = await api.arena.getPredictionsByEvent(eventId);
      set({ predictions, loadingPredictions: false });
    } catch (error) {
      console.error("Failed to fetch predictions:", error);
      set({ loadingPredictions: false });
    }
  },

  runArena: async (eventId, modelId, promptId) => {
    set({ isRunning: true });
    try {
      await api.arena.runBatch({ eventId, modelId, promptId });
      await get().fetchPredictions(eventId);
      set({ runId: `run-${Date.now().toString(36)}` });
    } catch (error) {
      console.error("Arena run failed", error);
      throw error;
    } finally {
      set({ isRunning: false });
    }
  },

  // ── History ───────────────────────────────────────────────────────────────────

  fetchHistory: async () => {
    set({ loadingHistory: true });
    try {
      const history = await api.arena.getHistory();
      set({ history, loadingHistory: false });
    } catch (error) {
      console.error("Failed to fetch history:", error);
      set({ loadingHistory: false });
    }
  },

  // ── Models + Prompts ─────────────────────────────────────────────────────────

  fetchModels: async () => {
    set({ loadingModels: true });
    try {
      const models = await api.admin.getModels();
      set({ models, loadingModels: false });
      // Auto-select first model if none selected
      if (models.length > 0 && !get().selectedModelId) {
        const firstModel = models[0] as any;
        set({ selectedModelId: firstModel.id });
        // Load prompts for it
        await get().fetchPrompts(firstModel.id);
      }
    } catch (error) {
      console.error("Failed to fetch models:", error);
      set({ loadingModels: false });
    }
  },

  fetchPrompts: async (modelId?: string) => {
    try {
      const prompts = await api.admin.getPrompts(modelId);
      set({ prompts });
      // Auto-select latest prompt if none selected
      if (prompts.length > 0 && !get().selectedPromptId) {
        set({ selectedPromptId: prompts[0].id });
      }
    } catch (error) {
      console.error("Failed to fetch prompts:", error);
    }
  },

  setSelectedModelId: (id) => {
    set({ selectedModelId: id, selectedPromptId: null, prompts: [] });
    get().fetchPrompts(id);
  },

  setSelectedPromptId: (id) => set({ selectedPromptId: id }),

  // ── Admin UI helpers (local-only, no API call needed — manage via UI) ────────

  toggleModelActive: (id) =>
    set((s) => ({
      models: s.models.map((m) =>
        (m as any).id === id ? { ...m, active: !(m as any).active } : m
      ),
    })),

  updateMemoryLimit: (id, limit) =>
    set((s) => ({
      models: s.models.map((m) =>
        (m as any).id === id ? { ...m, memoryLimit: limit } : m
      ),
    })),

  // ── Reset ─────────────────────────────────────────────────────────────────────

  resetArena: () =>
    set({
      fights: [],
      predictions: [],
      isRunning: false,
    }),
}));