import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import jobReducer from './slices/jobSlice';
import profileReducer from './slices/profileSlice';
import companyReducer from './slices/companySlice';
import applicationReducer from './slices/applicationSlice';
import interviewReducer from './slices/interviewSlice';
import notificationReducer from './slices/notificationSlice';
import adminReducer from './slices/adminSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobReducer,
    profile: profileReducer,
    companies: companyReducer,
    applications: applicationReducer,
    interviews: interviewReducer,
    notifications: notificationReducer,
    admin: adminReducer,
  },
});

export default store;
