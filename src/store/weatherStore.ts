import { create } from 'zustand';
import type {
  Location,
  WeatherData,
  WeatherServiceId,
  WeatherStatus,
} from '@/types/weather';

interface WeatherState {
  activeServiceId: WeatherServiceId;
  location: Location | null;
  weatherData: WeatherData | null;
  status: WeatherStatus;
  error: string | null;
}

interface WeatherActions {
  setActiveService: (id: WeatherServiceId) => void;
  setLocation: (location: Location | null) => void;
  setWeatherData: (data: WeatherData) => void;
  setStatus: (status: WeatherStatus) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState: WeatherState = {
  activeServiceId: 'open-meteo',
  location: null,
  weatherData: null,
  status: 'idle',
  error: null,
};

export const useWeatherStore = create<WeatherState & WeatherActions>(set => ({
  ...initialState,

  setActiveService: id => set({ activeServiceId: id }),
  setLocation: location => set({ location }),
  setWeatherData: data =>
    set({ weatherData: data, status: 'success', error: null }),
  setStatus: status => set({ status }),
  setError: error => set({ error, status: 'error' }),
  reset: () => set(initialState),
}));
