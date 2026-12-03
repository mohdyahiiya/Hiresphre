import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchMyInterviews = createAsyncThunk('interviews/fetchMy', async (_, thunkAPI) => {
  try {
    const res = await api.get('/interviews/my');
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const scheduleInterview = createAsyncThunk('interviews/schedule', async (payload, thunkAPI) => {
  try {
    const res = await api.post('/interviews', payload);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const updateInterview = createAsyncThunk(
  'interviews/update',
  async ({ id, data }, thunkAPI) => {
    try {
      const res = await api.put(`/interviews/${id}`, data);
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

export const cancelInterview = createAsyncThunk('interviews/cancel', async (id, thunkAPI) => {
  try {
    const res = await api.patch(`/interviews/${id}/cancel`);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const submitFeedback = createAsyncThunk('interviews/submitFeedback', async (payload, thunkAPI) => {
  try {
    const res = await api.post('/feedback', payload);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const fetchFeedbackByApplication = createAsyncThunk(
  'interviews/fetchFeedback',
  async (applicationId, thunkAPI) => {
    try {
      const res = await api.get(`/feedback/application/${applicationId}`);
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

const interviewSlice = createSlice({
  name: 'interviews',
  initialState: {
    items: [],
    feedbackHistory: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyInterviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyInterviews.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMyInterviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(scheduleInterview.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateInterview.fulfilled, (state, action) => {
        state.items = state.items.map((item) =>
          item._id === action.payload._id ? { ...item, ...action.payload } : item
        );
      })
      .addCase(cancelInterview.fulfilled, (state, action) => {
        state.items = state.items.map((item) =>
          item._id === action.payload._id ? { ...item, status: 'Cancelled' } : item
        );
      })
      .addCase(submitFeedback.fulfilled, (state, action) => {
        state.feedbackHistory.push(action.payload);
        state.items = state.items.map((item) =>
          item._id === action.payload.interviewId ? { ...item, status: 'Completed' } : item
        );
      })
      .addCase(fetchFeedbackByApplication.fulfilled, (state, action) => {
        state.feedbackHistory = action.payload;
      });
  },
});

export default interviewSlice.reducer;
