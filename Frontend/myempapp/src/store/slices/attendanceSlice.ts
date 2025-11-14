import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { AttendanceRecord } from '../../types';

interface AttendanceStats {
  totalDays: number;
  presentDays: number;
  lateDays: number;
  absentDays: number;
  totalHours: number;
  avgHours: number;
  overtimeHours: number;
  weeklyData: Array<{
    day: string;
    hours: number;
    status: string;
  }>;
}

interface AttendanceState {
  records: AttendanceRecord[];
  todayRecord: any | null;
  stats: AttendanceStats | null;
  loading: boolean;
  error: string | null;
  message: string | null;
}

const initialState: AttendanceState = {
  records: [],
  todayRecord: null,
  stats: null,
  loading: false,
  error: null,
  message: null,
};

export const checkInOut = createAsyncThunk(
  'attendance/checkInOut',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.post('/attendance/checkinout');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to check in/out');
    }
  }
);

export const fetchAttendanceStats = createAsyncThunk(
  'attendance/fetchStats',
  async () => {
    const response = await api.get('/attendance/stats');
    return response.data;
  }
);

export const fetchTodayAttendance = createAsyncThunk(
  'attendance/fetchToday',
  async () => {
    const response = await api.get('/attendance/today');
    return response.data;
  }
);

const attendanceSlice = createSlice({
  name: 'attendance',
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
      .addCase(checkInOut.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(checkInOut.fulfilled, (state, action) => {
        state.loading = false;
        state.todayRecord = action.payload;
        state.message = action.payload.message;
      })
      .addCase(checkInOut.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchAttendanceStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      .addCase(fetchTodayAttendance.fulfilled, (state, action) => {
        state.todayRecord = action.payload;
      });
  },
});

export const { clearError, clearMessage } = attendanceSlice.actions;
export default attendanceSlice.reducer;