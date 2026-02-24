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
            return request<Fighter[]>('/fighters');
        },

        getById: async (id: string): Promise<Fighter | undefined> => {
            return request<Fighter>(`/fighters/${id}`);
        },

        search: async (query: string): Promise<Fighter[]> => {
            return request<Fighter[]>(`/fighters/search?q=${encodeURIComponent(query)}`);
        }
    },

    arena: {
        runBatch: async (data: { eventId: string, modelId: string, promptId: string }): Promise<{ message: string, status: string }> => {
            return request<{ message: string, status: string }>('/arena/batch', {
                method: 'POST',
                body: JSON.stringify(data),
            });
        },

        getHistory: async (): Promise<any[]> => {
            return request<any[]>('/arena/history');
        },

        getEvents: async (): Promise<any[]> => {
            return request<any[]>('/arena/events');
        },
        
        getFightsByEvent: async (eventId: string): Promise<any[]> => {
            return request<any[]>(`/arena/fights/${eventId}`);
        },
        
        getPredictionsByEvent: async (eventId: string): Promise<any[]> => {
            return request<any[]>(`/arena/predictions/${eventId}`);
        },
        
        getBatch: async (batchId: string): Promise<any> => {
            return request<any>(`/arena/batches/${batchId}`);
        }
    },

    admin: {
        getModels: async (): Promise<AIModel[]> => {
            return request<AIModel[]>('/admin/models');
        }
    }
};
