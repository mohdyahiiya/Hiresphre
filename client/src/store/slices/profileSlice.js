import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchMyProfile = createAsyncThunk('profile/fetchMe', async (_, thunkAPI) => {
  try {
    const res = await api.get('/profile/me');
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const updateMyProfile = createAsyncThunk('profile/updateMe', async (payload, thunkAPI) => {
  try {
    const res = await api.put('/profile/me', payload);
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const uploadResume = createAsyncThunk('profile/uploadResume', async (formData, thunkAPI) => {
  try {
    const res = await api.post('/profile/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const uploadPicture = createAsyncThunk('profile/uploadPicture', async (formData, thunkAPI) => {
  try {
    const res = await api.post('/profile/picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const parseResume = createAsyncThunk('profile/parseResume', async (formData, thunkAPI) => {
  try {
    const res = await api.post('/profile/parse-resume?previewOnly=true', formData, {
      headers: formData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

const profileSlice = createSlice({
  name: 'profile',
  initialState: {
    profile: null,
    parsedPreview: null,
    loading: false,
    saving: false,
    error: null,
  },
  reducers: {
    clearParsedPreview: (state) => {
      state.parsedPreview = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateMyProfile.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateMyProfile.fulfilled, (state, action) => {
        state.saving = false;
        state.profile = action.payload;
      })
      .addCase(updateMyProfile.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(uploadResume.pending, (state) => {
        state.saving = true;
      })
      .addCase(uploadResume.fulfilled, (state, action) => {
        state.saving = false;
        state.profile = { ...state.profile, ...action.payload };
      })
      .addCase(uploadResume.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(uploadPicture.fulfilled, (state, action) => {
        state.profile = { ...state.profile, profilePicture: action.payload.profilePicture };
      })
      .addCase(parseResume.fulfilled, (state, action) => {
        state.parsedPreview = action.payload;
      });
  },
});

export const { clearParsedPreview } = profileSlice.actions;
export default profileSlice.reducer;
