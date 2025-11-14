import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface LeaveRequest {
  leaveRequestId: number;
  employeeId: number;
  employeeName: string;
  startDate: string;
  endDate: string;
  leaveType: string;
  status: string;
  approverId?: number;
  approverName?: string;
}

interface LeaveState {
  requests: LeaveRequest[];
  loading: boolean;
  error: string | null;
}

const initialState: LeaveState = {
  requests: [],
  loading: false,
  error: null,
};

export const fetchLeaveRequests = createAsyncThunk(
  'leave/fetchRequests',
  async () => {
    const response = await api.get('/leaverequest');
    return response.data;
  }
);

export const createLeaveRequest = createAsyncThunk(
  'leave/createRequest',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await api.post('/leaverequest', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const updateLeaveStatus = createAsyncThunk(
  'leave/updateStatus',
  async ({ id, data }: { id: number; data: FormData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/leaverequest/${id}/status`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const updateLeaveRequest = createAsyncThunk(
  'leave/updateRequest',
  async ({ id, data }: { id: number; data: FormData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/leaverequest/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const deleteLeaveRequest = createAsyncThunk(
  'leave/deleteRequest',
  async (id: number, { rejectWithValue }) => {
    try {
      await api.delete(`/leaverequest/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const leaveSlice = createSlice({
  name: 'leave',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeaveRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeaveRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.requests = action.payload;
      })
      .addCase(fetchLeaveRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch leave requests';
      })
      .addCase(createLeaveRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createLeaveRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.requests.push(action.payload);
      })
      .addCase(createLeaveRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to create leave request';
      })
      .addCase(updateLeaveStatus.fulfilled, (state, action) => {
        const index = state.requests.findIndex(r => r.leaveRequestId === action.payload.leaveRequestId);
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
      })
      .addCase(updateLeaveRequest.fulfilled, (state, action) => {
        const index = state.requests.findIndex(r => r.leaveRequestId === action.payload.leaveRequestId);
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
      })
      .addCase(deleteLeaveRequest.fulfilled, (state, action) => {
        state.requests = state.requests.filter(r => r.leaveRequestId !== action.payload);
      });
  },
});

export const { clearError } = leaveSlice.actions;
export default leaveSlice.reducer;