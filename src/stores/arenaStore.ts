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
  
  // Predictions
  predictions: ModelPrediction[];
  loadingPredictions: boolean;
  
  // Models
  models: AIModel[];
  selectedModelIds: string[];

  // State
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
  
  // Actions — Models
  fetchModels: () => Promise<void>;
  toggleModel: (id: string) => void;

  // Reset
  resetArena: () => void;
}

export const useArenaStore = create<ArenaState>((set, get) => ({
  // State
  events: [],
  currentEventId: null,
  currentEventName: "",
  loadingEvents: false,
  fights: [],
  loadingFights: false,
  predictions: [],
  loadingPredictions: false,
  models: [],
  selectedModelIds: ["gpt4", "claude"],
  isRunning: false,
  runId: "",

  // Actions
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

  setCurrentEventId: (id: string) => set({ currentEventId: id }),
  setCurrentEventName: (name: string) => set({ currentEventName: name }),
  
  clearEventData: () => set({ fights: [], predictions: [] }),

  fetchFights: async (eventId: string) => {
    set({ loadingFights: true });
    try {
      const fights = await api.arena.getFightsByEvent(eventId);
      set({ fights, loadingFights: false });
    } catch (error) {
      console.error("Failed to fetch fights:", error);
      set({ loadingFights: false });
    }
  },

  fetchPredictions: async (eventId: string) => {
    set({ loadingPredictions: true });
    try {
      const predictions = await api.arena.getPredictionsByEvent(eventId);
      set({ predictions, loadingPredictions: false });
    } catch (error) {
      console.error("Failed to fetch predictions:", error);
      set({ loadingPredictions: false });
    }
  },

  runArena: async (eventId: string, modelId: string, promptId: string) => {
    set({ isRunning: true });
    try {
      await api.arena.runBatch({ eventId, modelId, promptId });
      // Refresh predictions after running
      await get().fetchPredictions(eventId);
      set({ runId: `run-${Date.now().toString(36)}` });
    } catch (error) {
      console.error("Arena run failed", error);
      throw error;
    } finally {
      set({ isRunning: false });
    }
  },

  fetchModels: async () => {
    const models = await api.admin.getModels();
    set({ models });
  },

  toggleModel: (id) =>
    set((s) => ({
      selectedModelIds: s.selectedModelIds.includes(id)
        ? s.selectedModelIds.filter((m) => m !== id)
        : [...s.selectedModelIds, id],
    })),

  resetArena: () => set({
    fights: [],
    predictions: [],
    isRunning: false,
  }),
}));