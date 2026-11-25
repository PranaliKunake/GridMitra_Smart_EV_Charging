import { create } from 'zustand';
import api from '../services/api';
import { SimulationState, ApiResponse } from '../types';

interface SimulationStoreState {
  state: SimulationState | null;
  isLoading: boolean;
  error: string | null;
  fetchStatus: () => Promise<void>;
  startSimulation: (speed?: number) => Promise<void>;
  pauseSimulation: () => Promise<void>;
  resetSimulation: () => Promise<void>;
  switchProfile: (profileId: string) => Promise<void>;
  applyScenario: (scenarioId: string) => Promise<void>;
}

export const useSimulationStore = create<SimulationStoreState>((set, get) => ({
  state: null,
  isLoading: false,
  error: null,

  fetchStatus: async () => {
    try {
      const res = await api.get<ApiResponse<SimulationState>>('/simulation/status');
      set({ state: res.data.data, error: null });
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  startSimulation: async (speed = 1.0) => {
    set({ isLoading: true });
    try {
      const res = await api.post<ApiResponse<SimulationState>>('/simulation/start', { speed });
      set({ state: res.data.data, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
    }
  },

  pauseSimulation: async () => {
    set({ isLoading: true });
    try {
      const res = await api.post<ApiResponse<SimulationState>>('/simulation/pause');
      set({ state: res.data.data, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
    }
  },

  resetSimulation: async () => {
    set({ isLoading: true });
    try {
      const res = await api.post<ApiResponse<SimulationState>>('/simulation/reset');
      set({ state: res.data.data, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
    }
  },

  switchProfile: async (profileId: string) => {
    set({ isLoading: true });
    try {
      const res = await api.post<ApiResponse<SimulationState>>('/simulation/profile', { profile_id: profileId });
      set({ state: res.data.data, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
    }
  },

  applyScenario: async (scenarioId: string) => {
    set({ isLoading: true });
    try {
      const res = await api.post<ApiResponse<SimulationState>>('/simulation/scenario', { scenario_id: scenarioId });
      set({ state: res.data.data, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
    }
  },
}));
