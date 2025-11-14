import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { ExpenseClaim } from '../../types';

interface ExpenseState {
  myClaims: ExpenseClaim[];
  pendingApprovals: ExpenseClaim[];
  pendingPayments: ExpenseClaim[];
  loading: boolean;
  error: string | null;
}

const initialState: ExpenseState = {
  myClaims: [],
  pendingApprovals: [],
  pendingPayments: [],
  loading: false,
  error: null,
};

// Fetch user's own claims
export const fetchMyClaims = createAsyncThunk(
  'expense/fetchMyClaims',
  async () => {
    const response = await api.get('/expenseclaim/my-claims');
    return response.data;
  }
);

// Fetch pending approvals for managers
export const fetchPendingApprovals = createAsyncThunk(
  'expense/fetchPendingApprovals',
  async () => {
    const response = await api.get('/expenseclaim/pending-approvals');
    return response.data;
  }
);

// Fetch pending payments for HR
export const fetchPendingPayments = createAsyncThunk(
  'expense/fetchPendingPayments',
  async () => {
    const response = await api.get('/expenseclaim/pending-payments');
    return response.data;
  }
);

// Fetch all claims for managers/HR
export const fetchAllClaims = createAsyncThunk(
  'expense/fetchAllClaims',
  async () => {
    const response = await api.get('/expenseclaim/all');
    return response.data;
  }
);

// Create medical claim
export const createMedicalClaim = createAsyncThunk(
  'expense/createMedicalClaim',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await api.post('/expenseclaim/medical', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Create travel claim
export const createTravelClaim = createAsyncThunk(
  'expense/createTravelClaim',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await api.post('/expenseclaim/travel', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Create education claim
export const createEducationClaim = createAsyncThunk(
  'expense/createEducationClaim',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await api.post('/expenseclaim/education', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Create miscellaneous claim
export const createMiscellaneousClaim = createAsyncThunk(
  'expense/createMiscellaneousClaim',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await api.post('/expenseclaim/miscellaneous', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Approve or reject claim
export const approveClaim = createAsyncThunk(
  'expense/approveClaim',
  async ({ id, data }: { id: number; data: FormData }, { rejectWithValue }) => {
    try {
      console.log('Making API call to:', `/expenseclaim/${id}/approve`);
      console.log('Request headers:', { 'Content-Type': 'multipart/form-data' });
      
      const response = await api.put(`/expenseclaim/${id}/approve`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      console.log('API Response status:', response.status);
      console.log('API Response data:', response.data);
      
      // Return the response data with the claim ID
      return { 
        ...response.data, 
        expenseClaimId: id,
        status: data.get('Status')
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Update payment status
export const updatePaymentStatus = createAsyncThunk(
  'expense/updatePaymentStatus',
  async ({ id, data }: { id: number; data: FormData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/expenseclaim/${id}/payment-status`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// View claim document
export const viewClaimDocument = createAsyncThunk(
  'expense/viewDocument',
  async (claimId: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/expenseclaim/${claimId}/document/view`, {
        responseType: 'blob'
      });
      
      // Get content type from response headers
      const contentType = response.headers['content-type'] || 'application/octet-stream';
      const blob = new Blob([response.data], { type: contentType });
      const url = window.URL.createObjectURL(blob);
      
      window.open(url, '_blank');
      
      // Clean up the URL after a delay
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      
      return claimId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Download claim document
export const downloadClaimDocument = createAsyncThunk(
  'expense/downloadDocument',
  async (claimId: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/expenseclaim/${claimId}/document/download`, {
        responseType: 'blob'
      });
      
      // Get content type and filename from response headers
      const contentType = response.headers['content-type'] || 'application/octet-stream';
      const contentDisposition = response.headers['content-disposition'];
      
      let filename = `claim-${claimId}-document`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);;
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }
      
      const blob = new Blob([response.data], { type: contentType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return claimId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const expenseSlice = createSlice({
  name: 'expense',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    removePendingClaim: (state, action) => {
      const claimId = action.payload;
      state.pendingApprovals = state.pendingApprovals.filter(
        c => c.expenseClaimId !== claimId
      );
      console.log('Manually removed claim from pending approvals:', claimId);
    },
    updateClaimStatus: (state, action) => {
      const { claimId, status, approved } = action.payload;
      
      // Find and update in myClaims
      const myClaimIndex = state.myClaims.findIndex(c => c.expenseClaimId === claimId);
      if (myClaimIndex !== -1) {
        state.myClaims[myClaimIndex].status = status;
        console.log('Manual update: Updated myClaims status to', status);
      }
      
      // Remove from pending approvals
      state.pendingApprovals = state.pendingApprovals.filter(
        c => c.expenseClaimId !== claimId
      );
      
      // If approved, add to pending payments
      if (approved) {
        const claim = state.myClaims.find(c => c.expenseClaimId === claimId);
        if (claim) {
          const existsInPayments = state.pendingPayments.some(c => c.expenseClaimId === claimId);
          if (!existsInPayments) {
            state.pendingPayments.push({ ...claim, status: 'Approved', paymentStatus: 'Pending' });
            console.log('Manual update: Added to pending payments');
          }
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch my claims
      .addCase(fetchMyClaims.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyClaims.fulfilled, (state, action) => {
        state.loading = false;
        state.myClaims = action.payload;
      })
      .addCase(fetchMyClaims.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch claims';
      })
      // Fetch pending approvals
      .addCase(fetchPendingApprovals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPendingApprovals.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingApprovals = action.payload;
      })
      .addCase(fetchPendingApprovals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch pending approvals';
      })
      // Fetch pending payments
      .addCase(fetchPendingPayments.fulfilled, (state, action) => {
        state.pendingPayments = action.payload;
      })
      // Create claims
      .addCase(createMedicalClaim.fulfilled, (state, action) => {
        state.myClaims.push(action.payload);
      })
      .addCase(createTravelClaim.fulfilled, (state, action) => {
        state.myClaims.push(action.payload);
      })
      .addCase(createEducationClaim.fulfilled, (state, action) => {
        state.myClaims.push(action.payload);
      })
      .addCase(createMiscellaneousClaim.fulfilled, (state, action) => {
        state.myClaims.push(action.payload);
      })
      // Approve claim
      .addCase(approveClaim.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(approveClaim.fulfilled, (state, action) => {
        state.loading = false;
        const claimId = action.meta.arg.id;
        const status = action.meta.arg.data.get('Status');
        const isApproved = status === 'Approved';
        const newStatus = isApproved ? 'Approved' : 'Rejected';
        
        console.log('Redux: Approval fulfilled', { claimId, isApproved, newStatus });
        
        // Find the original claim from pending approvals
        const originalClaim = state.pendingApprovals.find(c => c.expenseClaimId === claimId);
        
        // Remove from pending approvals
        state.pendingApprovals = state.pendingApprovals.filter(
          c => c.expenseClaimId !== claimId
        );
        console.log('Redux: Removed from pending approvals');
        
        // Update ALL instances of this claim across all arrays
        if (originalClaim) {
          const updatedClaim = { ...originalClaim, status: newStatus };
          
          // Update in myClaims
          const myClaimIndex = state.myClaims.findIndex(c => c.expenseClaimId === claimId);
          if (myClaimIndex !== -1) {
            state.myClaims[myClaimIndex] = updatedClaim;
            console.log('Redux: Updated myClaims status to', newStatus);
          }
          
          // If approved, add to pending payments
          if (isApproved) {
            const existsInPayments = state.pendingPayments.some(c => c.expenseClaimId === claimId);
            if (!existsInPayments) {
              state.pendingPayments.push({ ...updatedClaim, paymentStatus: 'Pending' });
              console.log('Redux: Added to pending payments');
            }
          }
        }
      })
      .addCase(approveClaim.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to approve claim';
      })
      // Update payment status
      .addCase(updatePaymentStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePaymentStatus.fulfilled, (state, action) => {
        state.loading = false;
        // Remove from pending payments if paid
        if (action.payload.paymentStatus === 'Paid') {
          const index = state.pendingPayments.findIndex(c => c.expenseClaimId === action.payload.expenseClaimId);
          if (index !== -1) {
            state.pendingPayments.splice(index, 1);
          }
        }
      })
      .addCase(updatePaymentStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to update payment status';
      });
  },
});

export const { clearError, removePendingClaim, updateClaimStatus } = expenseSlice.actions;
export default expenseSlice.reducer;