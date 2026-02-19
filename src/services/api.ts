import { USE_MOCK_DATA, DEFAULT_MODELS } from '../config/constants';
import { MOCK_FIGHTERS, MOCK_HISTORY, MOCK_FULL_CARD } from '../data/mock';
import type { Fighter, PredictionEvent, AIModel, PredictionBatch } from '../types';

const API_BASE = 'http://localhost:3000/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    });

    if (!res.ok) {
        throw new Error(`API Error: ${res.status} ${res.statusText}`);
    }

    return res.json();
}

export const api = {
    fighters: {
        getAll: async (): Promise<Fighter[]> => {
            if (USE_MOCK_DATA) {
                await new Promise(r => setTimeout(r, 500));
                return MOCK_FIGHTERS;
            }
            return request<Fighter[]>('/fighters');
        },

        getById: async (id: string): Promise<Fighter | undefined> => {
            if (USE_MOCK_DATA) {
                await new Promise(r => setTimeout(r, 300));
                return MOCK_FIGHTERS.find(f => f.id === id);
            }
            return request<Fighter>(`/fighters/${id}`);
        },

        search: async (query: string): Promise<Fighter[]> => {
            if (USE_MOCK_DATA) {
                await new Promise(r => setTimeout(r, 200));
                const q = query.toLowerCase();
                return MOCK_FIGHTERS.filter(f => f.name.toLowerCase().includes(q));
            }
            return request<Fighter[]>(`/fighters/search?q=${encodeURIComponent(query)}`);
        }
    },

    arena: {
        runBatch: async (eventId: string, modelId: string, promptId: string): Promise<{ message: string, status: string }> => {
            if (USE_MOCK_DATA) {
                await new Promise(r => setTimeout(r, 1000));
                return { message: 'Mock Batch Started', status: 'PROCESSING' };
            }
            return request<{ message: string, status: string }>('/arena/run', {
                method: 'POST',
                body: JSON.stringify({ eventId, modelId, promptId }),
            });
        },

        getHistory: async (): Promise<any[]> => {
            if (USE_MOCK_DATA) {
                await new Promise(r => setTimeout(r, 500));
                return MOCK_HISTORY;
            }
            return request<any[]>('/arena/history');
        },

        getBatch: async (batchId: string): Promise<any> => {
            if (USE_MOCK_DATA) {
                return null;
            }
            return request<any>(`/arena/batches/${batchId}`);
        }
    },

    admin: {
        getModels: async (): Promise<AIModel[]> => {
            if (USE_MOCK_DATA) {
                return DEFAULT_MODELS as unknown as AIModel[];
            }
            return request<AIModel[]>('/admin/models');
        }
    }
};
