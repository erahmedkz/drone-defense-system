// src/store/stationSlice.ts

import { createSlice } from '@reduxjs/toolkit';
import type { Station } from '../types/station';

export interface StationState {
  stations: Station[];
}

const initialState: StationState = {
  stations: [],
};

const stationSlice = createSlice({
  name: 'stations',
  initialState,
  reducers: {
    setStations(state, action: { payload: Station[] }) {
      state.stations = action.payload;
    },
    updateStation(state, action: { payload: Station }) {
      const idx = state.stations.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) {
        state.stations[idx] = action.payload;
      } else {
        state.stations.push(action.payload);
      }
    },
  },
});

export const { setStations, updateStation } = stationSlice.actions;
export default stationSlice.reducer;
