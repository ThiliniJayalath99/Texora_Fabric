import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../lib/api';

export const submitFeedback = createAsyncThunk(
  'feedback/submitFeedback',
  async (feedback: { message: string; recommendations?: any[]; preferences?: any; garmentType?: string; temperature?: number; humidity?: number; windSpeed?: number }, { rejectWithValue }) => {
    try {
      const response = await api.post('/api/feedback', feedback);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to submit feedback');
    }
  }
);

interface FeedbackState {
  loading: boolean;
  error: string | null;
  success: boolean;
}

const initialState: FeedbackState = {
  loading: false,
  error: null,
  success: false,
};

const feedbackSlice = createSlice({
  name: 'feedback',
  initialState,
  reducers: {
    resetFeedback: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitFeedback.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(submitFeedback.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(submitFeedback.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetFeedback } = feedbackSlice.actions;
export default feedbackSlice.reducer;
