import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchJobs = createAsyncThunk('jobs/fetchAll', async (params = {}, thunkAPI) => {
  try {
    const res = await api.get('/jobs', { params });
    return { jobs: res.data.data, meta: res.data.meta };
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const fetchJobById = createAsyncThunk('jobs/fetchById', async (id, thunkAPI) => {
  try {
    const res = await api.get(`/jobs/${id}`);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const fetchMyJobs = createAsyncThunk('jobs/fetchMy', async (params = {}, thunkAPI) => {
  try {
    const res = await api.get('/jobs/my', { params });
    return { jobs: res.data.data, meta: res.data.meta };
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const createJob = createAsyncThunk('jobs/create', async (payload, thunkAPI) => {
  try {
    const res = await api.post('/jobs', payload);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const updateJob = createAsyncThunk('jobs/update', async ({ id, data }, thunkAPI) => {
  try {
    const res = await api.put(`/jobs/${id}`, data);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const toggleJobStatus = createAsyncThunk('jobs/toggleStatus', async ({ id, status }, thunkAPI) => {
  try {
    const res = await api.patch(`/jobs/${id}/status`, { status });
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const deleteJob = createAsyncThunk('jobs/delete', async (id, thunkAPI) => {
  try {
    await api.delete(`/jobs/${id}`);
    return id;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const fetchSavedJobs = createAsyncThunk('jobs/fetchSaved', async (_, thunkAPI) => {
  try {
    const res = await api.get('/jobs/saved/list');
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const toggleSaveJob = createAsyncThunk('jobs/toggleSave', async (jobId, thunkAPI) => {
  try {
    const res = await api.post(`/jobs/${jobId}/save`);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

const jobSlice = createSlice({
  name: 'jobs',
  initialState: {
    items: [],
    myJobs: [],
    savedJobs: [],
    currentJob: null,
    meta: { total: 0, page: 1, limit: 9, totalPages: 1 },
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentJob: (state) => {
      state.currentJob = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.jobs;
        state.meta = action.payload.meta;
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchJobById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentJob = action.payload;
      })
      .addCase(fetchJobById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMyJobs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.myJobs = action.payload.jobs;
      })
      .addCase(fetchMyJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.myJobs.unshift(action.payload);
      })
      .addCase(updateJob.fulfilled, (state, action) => {
        state.myJobs = state.myJobs.map((j) =>
          j._id === action.payload._id ? { ...j, ...action.payload } : j
        );
      })
      .addCase(toggleJobStatus.fulfilled, (state, action) => {
        state.myJobs = state.myJobs.map((j) =>
          j._id === action.payload._id ? { ...j, status: action.payload.status } : j
        );
      })
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.myJobs = state.myJobs.filter((j) => j._id !== action.payload);
      })
      .addCase(fetchSavedJobs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSavedJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.savedJobs = action.payload;
      })
      .addCase(fetchSavedJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(toggleSaveJob.fulfilled, (state, action) => {
        const { jobId, isSaved } = action.payload;
        state.items = state.items.map((j) =>
          j._id === jobId ? { ...j, isSaved } : j
        );
        if (state.currentJob && state.currentJob._id === jobId) {
          state.currentJob.isSaved = isSaved;
        }
        if (!isSaved) {
          state.savedJobs = state.savedJobs.filter((s) => s.jobId?._id !== jobId);
        }
      });
  },
});

export const { clearCurrentJob } = jobSlice.actions;
export default jobSlice.reducer;
