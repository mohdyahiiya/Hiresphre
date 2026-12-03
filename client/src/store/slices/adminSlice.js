import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchPlatformAnalytics = createAsyncThunk('admin/analytics', async (_, thunkAPI) => {
  try {
    const res = await api.get('/admin/analytics');
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const fetchAdminUsers = createAsyncThunk('admin/users', async (params = {}, thunkAPI) => {
  try {
    const res = await api.get('/admin/users', { params });
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const updateAdminUserStatus = createAsyncThunk(
  'admin/updateUserStatus',
  async ({ id, status }, thunkAPI) => {
    try {
      const res = await api.patch(`/admin/users/${id}/status`, { status });
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

export const fetchAdminCompanies = createAsyncThunk(
  'admin/companies',
  async (params = {}, thunkAPI) => {
    try {
      const res = await api.get('/admin/companies', { params });
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

export const verifyAdminCompany = createAsyncThunk(
  'admin/verifyCompany',
  async ({ id, verificationStatus, rejectionReason = '' }, thunkAPI) => {
    try {
      const res = await api.patch(`/admin/companies/${id}/verify`, {
        verificationStatus,
        rejectionReason,
      });
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

export const fetchAdminJobs = createAsyncThunk('admin/jobs', async (params = {}, thunkAPI) => {
  try {
    const res = await api.get('/admin/jobs', { params });
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const moderateAdminJob = createAsyncThunk(
  'admin/moderateJob',
  async ({ id, moderationStatus }, thunkAPI) => {
    try {
      const res = await api.patch(`/admin/jobs/${id}/moderate`, { moderationStatus });
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

export const fetchAdminReports = createAsyncThunk('admin/reports', async (params = {}, thunkAPI) => {
  try {
    const res = await api.get('/admin/reports', { params });
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const resolveAdminReport = createAsyncThunk(
  'admin/resolveReport',
  async ({ id, status, adminNote }, thunkAPI) => {
    try {
      const res = await api.patch(`/admin/reports/${id}`, { status, adminNote });
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

export const fetchAdminLogs = createAsyncThunk('admin/logs', async (_, thunkAPI) => {
  try {
    const res = await api.get('/admin/logs');
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    analytics: null,
    users: [],
    companies: [],
    jobs: [],
    reports: [],
    logs: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlatformAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPlatformAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.analytics = action.payload;
      })
      .addCase(fetchPlatformAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.users = action.payload;
      })
      .addCase(updateAdminUserStatus.fulfilled, (state, action) => {
        state.users = state.users.map((u) =>
          u._id === action.payload._id ? { ...u, status: action.payload.status } : u
        );
      })
      .addCase(fetchAdminCompanies.fulfilled, (state, action) => {
        state.companies = action.payload;
      })
      .addCase(verifyAdminCompany.fulfilled, (state, action) => {
        state.companies = state.companies.map((c) =>
          c._id === action.payload._id ? { ...c, ...action.payload } : c
        );
      })
      .addCase(fetchAdminJobs.fulfilled, (state, action) => {
        state.jobs = action.payload;
      })
      .addCase(moderateAdminJob.fulfilled, (state, action) => {
        state.jobs = state.jobs.map((j) =>
          j._id === action.payload._id
            ? { ...j, moderationStatus: action.payload.moderationStatus, status: action.payload.status }
            : j
        );
      })
      .addCase(fetchAdminReports.fulfilled, (state, action) => {
        state.reports = action.payload;
      })
      .addCase(resolveAdminReport.fulfilled, (state, action) => {
        state.reports = state.reports.map((r) =>
          r._id === action.payload._id
            ? { ...r, status: action.payload.status, adminNote: action.payload.adminNote }
            : r
        );
      })
      .addCase(fetchAdminLogs.fulfilled, (state, action) => {
        state.logs = action.payload;
      });
  },
});

export default adminSlice.reducer;
