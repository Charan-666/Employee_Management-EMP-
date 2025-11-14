import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface ResignationRequest {
  resignationRequestId: number;
  employeeId: number;
  employeeName: string;
  requestedDate: string;
  lastWorkingDay: string;
  reason: string;
  notes: string;
  status: string;
  processedBy?: number;
  processedByName?: string;
  processedDate?: string;
  processingNotes?: string;
}

interface FinalSettlement {
  pendingSalary: number;
  unusedLeaveEncashment: number;
  pendingExpenseReimbursements: number;
  noticePeriodDeduction: number;
  otherDeductions: number;
  grossFinalSettlement: number;
  taxDeduction: number;
  netFinalSettlement: number;
  unusedLeaveDays: number;
  settlementNotes: string;
}

interface OffboardingStatus {
  employeeId: number;
  employeeName: string;
  status: string;
  lastWorkingDay: string;
  reason: string;
  notes: string;
  processedDate: string;
  finalSettlement?: FinalSettlement;
}

interface OffboardingState {
  resignationRequests: ResignationRequest[];
  myResignationRequests: ResignationRequest[];
  offboardingRequests: OffboardingStatus[];
  myStatus: OffboardingStatus | null;
  finalSettlement: FinalSettlement | null;
  loading: boolean;
  error: string | null;
  message: string | null;
}

const initialState: OffboardingState = {
  resignationRequests: [],
  myResignationRequests: [],
  offboardingRequests: [],
  myStatus: null,
  finalSettlement: null,
  loading: false,
  error: null,
  message: null,
};

export const submitResignation = createAsyncThunk(
  'offboarding/submitResignation',
  async (data: { lastWorkingDay: string; reason: string; notes: string }, { rejectWithValue }) => {
    try {
      const payload = {
        lastWorkingDay: new Date(data.lastWorkingDay).toISOString(),
        reason: data.reason,
        notes: data.notes || ''
      };
      
      const response = await api.post('/offboarding/submit-resignation', payload, {
        headers: { 'Content-Type': 'application/json' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit resignation');
    }
  }
);

export const fetchResignationRequests = createAsyncThunk(
  'offboarding/fetchResignationRequests',
  async () => {
    const response = await api.get('/offboarding/resignation-requests');
    return response.data;
  }
);

export const processResignation = createAsyncThunk(
  'offboarding/processResignation',
  async (data: { id: number; status: string; notes: string }, { rejectWithValue }) => {
    try {
      // Convert status string to enum integer value
      const statusValue = data.status === 'Approved' ? 2 : data.status === 'Rejected' ? 3 : 0;
      const payload = {
        status: statusValue,
        processingNotes: data.notes || ''
      };
      
      const response = await api.put(`/offboarding/process-resignation/${data.id}`, payload, {
        headers: { 'Content-Type': 'application/json' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to process resignation');
    }
  }
);

export const initiateOffboarding = createAsyncThunk(
  'offboarding/initiateOffboarding',
  async (data: { employeeId: number; offboardingType: string; lastWorkingDay: string; reason: string; notes: string; calculateFinalSettlement: boolean }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('EmployeeId', data.employeeId.toString());
      formData.append('OffboardingType', data.offboardingType);
      formData.append('LastWorkingDay', new Date(data.lastWorkingDay).toISOString());
      formData.append('Reason', data.reason);
      formData.append('Notes', data.notes || '');
      formData.append('CalculateFinalSettlement', data.calculateFinalSettlement.toString());
      
      const response = await api.post('/offboarding/initiate', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to initiate offboarding');
    }
  }
);

export const calculateFinalSettlement = createAsyncThunk(
  'offboarding/calculateFinalSettlement',
  async (data: { employeeId: number; lastWorkingDay: string }) => {
    const response = await api.get(`/offboarding/calculate-settlement/${data.employeeId}?lastWorkingDay=${data.lastWorkingDay}`);
    return response.data;
  }
);

export const fetchOffboardingRequests = createAsyncThunk(
  'offboarding/fetchOffboardingRequests',
  async () => {
    const response = await api.get('/offboarding/requests');
    return response.data;
  }
);

export const fetchMyOffboardingStatus = createAsyncThunk(
  'offboarding/fetchMyStatus',
  async () => {
    const response = await api.get('/offboarding/my-status');
    return response.data;
  }
);

export const fetchMyResignationRequests = createAsyncThunk(
  'offboarding/fetchMyResignationRequests',
  async () => {
    const response = await api.get('/offboarding/my-resignation-requests');
    return response.data;
  }
);

const offboardingSlice = createSlice({
  name: 'offboarding',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitResignation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitResignation.fulfilled, (state, action) => {
        state.loading = false;
        state.message = 'Resignation submitted successfully';
      })
      .addCase(submitResignation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchResignationRequests.fulfilled, (state, action) => {
        state.resignationRequests = action.payload;
      })
      .addCase(processResignation.fulfilled, (state, action) => {
        state.message = 'Resignation processed successfully';
        const index = state.resignationRequests.findIndex(r => r.resignationRequestId === action.payload.resignationRequestId);
        if (index !== -1) {
          state.resignationRequests[index] = action.payload;
        }
      })
      .addCase(processResignation.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(initiateOffboarding.fulfilled, (state, action) => {
        state.message = 'Offboarding initiated successfully';
        state.offboardingRequests.push(action.payload);
      })
      .addCase(initiateOffboarding.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(calculateFinalSettlement.fulfilled, (state, action) => {
        state.finalSettlement = action.payload;
      })
      .addCase(fetchOffboardingRequests.fulfilled, (state, action) => {
        state.offboardingRequests = action.payload;
      })
      .addCase(fetchMyOffboardingStatus.fulfilled, (state, action) => {
        state.myStatus = action.payload;
      })
      .addCase(fetchMyOffboardingStatus.rejected, (state, action) => {
        // If employee has no offboarding status (404), it's not an error
        state.myStatus = null;
      })
      .addCase(fetchMyResignationRequests.fulfilled, (state, action) => {
        state.myResignationRequests = action.payload;
      });
  },
});

export const { clearError, clearMessage } = offboardingSlice.actions;
export default offboardingSlice.reducer;