import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

// Hydrate initial state from localStorage
const storedUser = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
const storedAccessToken = localStorage.getItem('accessToken');
const storedRefreshToken = localStorage.getItem('refreshToken');

const initialState = {
  user: storedUser,
  accessToken: storedAccessToken,
  refreshToken: storedRefreshToken,
  otpRequired: false,
  otpEmail: '',
  empIdRequired: false,
  empIdEmail: '',
  loading: false,
  error: null,
  successMessage: null,
};

// Login user: validates credentials and triggers OTP
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data; // { otpRequired: true, email, message }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

// Verify OTP for login/register
export const verifyOTP = createAsyncThunk(
  'auth/verifyOTP',
  async ({ email, otp }, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/verify-otp', { email, otp });
      const data = response.data; // { _id, name, email, role, accessToken, refreshToken }
      
      // Store in local storage on success
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify({
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role
      }));
      
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'OTP verification failed');
    }
  }
);

// Verify Agent Employee ID for login
export const verifyAgentEmpId = createAsyncThunk(
  'auth/verifyAgentEmpId',
  async ({ email, employeeId }, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/verify-agent', { email, employeeId });
      const data = response.data; // { _id, name, email, role, accessToken, refreshToken }
      
      // Store in local storage on success
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify({
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role
      }));
      
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Employee ID verification failed');
    }
  }
);

// Register Customer or Agent
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ role, data }, { rejectWithValue }) => {
    try {
      const endpoint = role === 'Agent' ? '/auth/register-agent' : '/auth/register';
      const response = await api.post(endpoint, data);
      return { message: response.data.message, email: data.email };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Registration failed');
    }
  }
);

// Resend OTP
export const resendOTP = createAsyncThunk(
  'auth/resendOTP',
  async (email, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/resend-otp', { email });
      return response.data.message;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Resending OTP failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.successMessage = null;
    },
    resetOtpState: (state) => {
      state.otpRequired = false;
      state.otpEmail = '';
    },
    resetEmpIdState: (state) => {
      state.empIdRequired = false;
      state.empIdEmail = '';
    },
    logout: (state) => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.otpRequired = false;
      state.otpEmail = '';
      state.empIdRequired = false;
      state.empIdEmail = '';
      state.error = null;
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Login User
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.otpRequired = action.payload.otpRequired;
        state.empIdRequired = action.payload.empIdRequired;
        if (action.payload.otpRequired) {
          state.otpEmail = action.payload.email;
        } else if (action.payload.empIdRequired) {
          state.empIdEmail = action.payload.email;
        } else {
          state.accessToken = action.payload.accessToken;
          state.refreshToken = action.payload.refreshToken;
          state.user = {
            _id: action.payload._id,
            name: action.payload.name,
            email: action.payload.email,
            role: action.payload.role
          };
          localStorage.setItem('accessToken', action.payload.accessToken);
          localStorage.setItem('refreshToken', action.payload.refreshToken);
          localStorage.setItem('user', JSON.stringify({
            _id: action.payload._id,
            name: action.payload.name,
            email: action.payload.email,
            role: action.payload.role
          }));
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Verify OTP
      .addCase(verifyOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.otpRequired = false;
        state.otpEmail = '';
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.user = {
          _id: action.payload._id,
          name: action.payload.name,
          email: action.payload.email,
          role: action.payload.role
        };
      })
      .addCase(verifyOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Register User
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.otpRequired = true;
        state.otpEmail = action.payload.email;
        state.successMessage = action.payload.message;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Resend OTP
      .addCase(resendOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resendOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(resendOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Verify Agent Emp ID
      .addCase(verifyAgentEmpId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyAgentEmpId.fulfilled, (state, action) => {
        state.loading = false;
        state.empIdRequired = false;
        state.empIdEmail = '';
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.user = {
          _id: action.payload._id,
          name: action.payload.name,
          email: action.payload.email,
          role: action.payload.role
        };
      })
      .addCase(verifyAgentEmpId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccess, resetOtpState, resetEmpIdState, logout } = authSlice.actions;
export default authSlice.reducer;
