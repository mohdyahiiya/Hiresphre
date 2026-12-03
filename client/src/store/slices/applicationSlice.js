import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const applyToJob = createAsyncThunk('applications/apply', async (formData, thunkAPI) => {
  try {
    const res = await api.post('/applications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const fetchMyApplications = createAsyncThunk('applications/fetchMy', async (_, thunkAPI) => {
  try {
    const res = await api.get('/applications/my');
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const fetchJobApplications = createAsyncThunk(
  'applications/fetchByJob',
  async ({ jobId, params = {} }, thunkAPI) => {
    try {
      const res = await api.get(`/applications/job/${jobId}`, { params });
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

export const updateApplicationStatus = createAsyncThunk(
  'applications/updateStatus',
  async ({ id, status, note, recruiterNotes, finalDecision }, thunkAPI) => {
    try {
      const res = await api.patch(`/applications/${id}/status`, {
        status,
        note,
        recruiterNotes,
        finalDecision,
      });
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

export const updateRecruiterNotes = createAsyncThunk(
  'applications/updateNotes',
  async ({ id, recruiterNotes }, thunkAPI) => {
    try {
      const res = await api.patch(`/applications/${id}/notes`, { recruiterNotes });
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

export const fetchRecruiterAnalytics = createAsyncThunk(
  'applications/recruiterAnalytics',
  async (_, thunkAPI) => {
    try {
      const res = await api.get('/applications/recruiter/analytics');
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

const applicationSlice = createSlice({
  name: 'applications',
  initialState: {
    myApplications: [],
    jobApplications: [],
    selectedJob: null,
    recruiterAnalytics: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyApplications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.myApplications = action.payload;
      })
      .addCase(fetchMyApplications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchJobApplications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedJob = action.payload.job;
        state.jobApplications = action.payload.applications;
      })
      .addCase(fetchJobApplications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateApplicationStatus.fulfilled, (state, action) => {
        state.jobApplications = state.jobApplications.map((app) =>
          app._id === action.payload._id
            ? {
                ...app,
                status: action.payload.status,
                statusHistory: action.payload.statusHistory,
                recruiterNotes: action.payload.recruiterNotes,
                finalDecision: action.payload.finalDecision,
                lastUpdated: action.payload.lastUpdated,
              }
            : app
        );
      })
      .addCase(updateRecruiterNotes.fulfilled, (state, action) => {
        state.jobApplications = state.jobApplications.map((app) =>
          app._id === action.payload._id
            ? { ...app, recruiterNotes: action.payload.recruiterNotes }
            : app
        );
      })
      .addCase(fetchRecruiterAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRecruiterAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.recruiterAnalytics = action.payload;
      })
      .addCase(fetchRecruiterAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default applicationSlice.reducer;
