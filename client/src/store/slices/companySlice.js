import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { setCompanyInAuth } from './authSlice';

export const fetchCompanies = createAsyncThunk('companies/fetchAll', async (_, thunkAPI) => {
  try {
    const res = await api.get('/companies');
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const fetchMyCompany = createAsyncThunk('companies/fetchMy', async (_, thunkAPI) => {
  try {
    const res = await api.get('/companies/my');
    thunkAPI.dispatch(setCompanyInAuth(res.data.data));
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const createCompany = createAsyncThunk('companies/create', async (formData, thunkAPI) => {
  try {
    const res = await api.post('/companies', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    thunkAPI.dispatch(setCompanyInAuth(res.data.data));
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.message);
  }
});

export const updateCompany = createAsyncThunk(
  'companies/update',
  async ({ id, formData }, thunkAPI) => {
    try {
      const res = await api.put(`/companies/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      thunkAPI.dispatch(setCompanyInAuth(res.data.data));
      return res.data.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

const companySlice = createSlice({
  name: 'companies',
  initialState: {
    list: [],
    myCompany: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanies.fulfilled, (state, action) => {
        state.list = action.payload;
      })
      .addCase(fetchMyCompany.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyCompany.fulfilled, (state, action) => {
        state.loading = false;
        state.myCompany = action.payload;
      })
      .addCase(fetchMyCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createCompany.fulfilled, (state, action) => {
        state.myCompany = action.payload;
      })
      .addCase(updateCompany.fulfilled, (state, action) => {
        state.myCompany = action.payload;
      });
  },
});

export default companySlice.reducer;
