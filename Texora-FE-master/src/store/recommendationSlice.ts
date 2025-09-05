
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Recommendation, RecommendationsState } from '../types';

const initialState: RecommendationsState = {
  recommendations: [],
  garmentType: '',
  temperature: 25,
  humidity: 50,
  windSpeed: 0,
};

const recommendationsSlice = createSlice({
  name: 'recommendations',
  initialState,
  reducers: {
    setRecommendations: (state, action: PayloadAction<Recommendation[]>) => {
      state.recommendations = action.payload;
    },
    setRecommendationContext: (
      state,
      action: PayloadAction<{
        garmentType: string;
        temperature: number;
        humidity: number;
        windSpeed: number;
      }>
    ) => {
      state.garmentType = action.payload.garmentType;
      state.temperature = action.payload.temperature;
      state.humidity = action.payload.humidity;
      state.windSpeed = action.payload.windSpeed;
    },
  },
});

export const { setRecommendations, setRecommendationContext } = recommendationsSlice.actions;
export default recommendationsSlice.reducer;
