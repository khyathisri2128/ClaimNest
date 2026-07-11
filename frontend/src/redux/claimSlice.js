import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

// ─── Async Thunks ───────────────────────────────────────────────────────────

// Fetch all claims (Customer: own, Agent: all)
export const fetchClaims = createAsyncThunk('claims/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/claims');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch claims');
  }
});

// Submit a new claim with documents as FormData
export const submitClaim = createAsyncThunk('claims/submit', async (formData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/claims', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to submit claim');
  }
});

// Update a claim's status (Agent)
export const updateClaimStatus = createAsyncThunk('claims/updateStatus', async ({ id, status, aiNotes }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/claims/${id}`, { status, aiNotes });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update claim');
  }
});

// Submit KYC details for a claim (Customer)
export const submitKYC = createAsyncThunk('claims/submitKYC', async ({ id, aadharNumber, panNumber, bankAccount, ifscCode, acceptedTerms }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/claims/${id}/kyc`, { aadharNumber, panNumber, bankAccount, ifscCode, acceptedTerms });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to submit KYC details');
  }
});

// Send a message to the AI chat assistant
export const chatWithAI = createAsyncThunk('claims/aiChat', async ({ message, chatHistory }, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/ai/chat', { message, chatHistory });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'AI Assistant is unavailable');
  }
});

// ─── Slice ──────────────────────────────────────────────────────────────────

const claimSlice = createSlice({
  name: 'claims',
  initialState: {
    claims: [],
    loading: false,
    submitting: false,
    error: null,
    successMessage: null,
    aiLoading: false,
    aiError: null,
  },
  reducers: {
    clearClaimMessages: (state) => {
      state.error = null;
      state.successMessage = null;
      state.aiError = null;
    },
    // Handle real-time Socket.io updates
    addClaimRealtime: (state, action) => {
      const exists = state.claims.find(c => c._id === action.payload._id);
      if (!exists) state.claims.unshift(action.payload);
    },
    updateClaimRealtime: (state, action) => {
      const idx = state.claims.findIndex(c => c._id === action.payload._id);
      if (idx !== -1) state.claims[idx] = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch Claims
    builder
      .addCase(fetchClaims.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchClaims.fulfilled, (state, action) => { state.loading = false; state.claims = action.payload; })
      .addCase(fetchClaims.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    // Submit Claim
    builder
      .addCase(submitClaim.pending, (state) => { state.submitting = true; state.error = null; })
      .addCase(submitClaim.fulfilled, (state, action) => {
        state.submitting = false;
        state.successMessage = 'Claim submitted successfully!';
        state.claims.unshift(action.payload);
      })
      .addCase(submitClaim.rejected, (state, action) => { state.submitting = false; state.error = action.payload; });

    // Update Status
    builder
      .addCase(updateClaimStatus.pending, (state) => { state.loading = true; })
      .addCase(updateClaimStatus.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.claims.findIndex(c => c._id === action.payload._id);
        if (idx !== -1) state.claims[idx] = action.payload;
        state.successMessage = 'Claim status updated!';
      })
      .addCase(updateClaimStatus.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    // Submit KYC
    builder
      .addCase(submitKYC.pending, (state) => { state.submitting = true; state.error = null; })
      .addCase(submitKYC.fulfilled, (state, action) => {
        state.submitting = false;
        state.successMessage = 'KYC submitted! Your claim is now Settled.';
        const idx = state.claims.findIndex(c => c._id === action.payload._id);
        if (idx !== -1) state.claims[idx] = action.payload;
      })
      .addCase(submitKYC.rejected, (state, action) => { state.submitting = false; state.error = action.payload; });
  }
});

export const { clearClaimMessages, addClaimRealtime, updateClaimRealtime } = claimSlice.actions;
export default claimSlice.reducer;
