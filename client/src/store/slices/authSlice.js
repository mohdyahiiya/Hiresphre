import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const TOKEN_KEY = 'hiresphere_token';

export const registerUser = createAsyncThunk('auth/register', async (payload, thunkAPI) => {
  try {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem(TOKEN_KEY, res.data.data.token);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const loginUser = createAsyncThunk('auth/login', async (payload, thunkAPI) => {
  try {
    const res = await api.post('/auth/login', payload);
    localStorage.setItem(TOKEN_KEY, res.data.data.token);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue({ message: err.message, code: err.code });
  }
});

export const reactivateUser = createAsyncThunk('auth/reactivate', async (payload, thunkAPI) => {
  try {
    const res = await api.post('/auth/reactivate', payload);
    localStorage.setItem(TOKEN_KEY, res.data.data.token);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const fetchCurrentUser = createAsyncThunk('auth/fetchMe', async (_, thunkAPI) => {
  try {
    const res = await api.get('/auth/me');
    return res.data.data;
  } catch (err) {
    localStorage.removeItem(TOKEN_KEY);
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const updateAccount = createAsyncThunk('auth/updateMe', async (payload, thunkAPI) => {
  try {
    const res = await api.put('/auth/me', payload);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const deactivateAccount = createAsyncThunk('auth/deactivateMe', async (_, thunkAPI) => {
  try {
    await api.patch('/auth/me/deactivate');
    localStorage.removeItem(TOKEN_KEY);
    return true;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    company: null,
    token: localStorage.getItem(TOKEN_KEY) || null,
    loading: false,
    initialized: !localStorage.getItem(TOKEN_KEY),
    error: null,
    deactivatedPrompt: false,
  },
  reducers: {
    logout: (state) => {
      localStorage.removeItem(TOKEN_KEY);
      state.user = null;
      state.company = null;
      state.token = null;
      state.error = null;
      state.deactivatedPrompt = false;
      state.initialized = true;
    },
    clearAuthError: (state) => {
      state.error = null;
      state.deactivatedPrompt = false;
    },
    setCompanyInAuth: (state, action) => {
      state.company = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.initialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.deactivatedPrompt = false;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.company = action.payload.company || null;
        state.token = action.payload.token;
        state.initialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Login failed.';
        state.deactivatedPrompt = action.payload?.code === 'ACCOUNT_DEACTIVATED';
      })
      .addCase(reactivateUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(reactivateUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.deactivatedPrompt = false;
        state.initialized = true;
      })
      .addCase(reactivateUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.company = action.payload.company || null;
        state.initialized = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.initialized = true;
      })
      .addCase(updateAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAccount.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
      })
      .addCase(updateAccount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deactivateAccount.fulfilled, (state) => {
        state.user = null;
        state.company = null;
        state.token = null;
      });
  },
});

export const { logout, clearAuthError, setCompanyInAuth } = authSlice.actions;
export default authSlice.reducer;
