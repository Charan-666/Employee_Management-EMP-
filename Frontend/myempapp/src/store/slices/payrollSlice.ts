import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface PayrollRecord {
  payrollRecordId: number;
  employeeId: number;
  employeeName: string;
  payPeriodStart: string;
  payPeriodEnd: string;
  payDate: string;
  baseSalary: number;
  workingDaysInPeriod: number;
  actualWorkingDays: number;
  attendancePercentage: number;
  overtimeHours: number;
  overtimePay: number;
  paidLeaveDays: number;
  unpaidLeaveDays: number;
  leaveDeduction: number;
  performanceBonus: number;
  performanceScore?: number;
  expenseReimbursements: number;
  hraAllowance: number;
  transportAllowance: number;
  medicalAllowance: number;
  taxDeduction: number;
  pfDeduction: number;
  esiDeduction: number;
  otherDeductions: number;
  grossEarnings: number;
  totalDeductions: number;
  netPay: number;
  calculatedAt: string;
  isProcessed: boolean;
  notes?: string;
}

interface PayrollSummary {
  totalEmployees: number;
  totalGrossEarnings: number;
  totalDeductions: number;
  totalNetPay: number;
  payPeriodStart: string;
  payPeriodEnd: string;
  payrollRecords: PayrollRecord[];
}

interface PayrollState {
  records: PayrollRecord[];
  summary: PayrollSummary | null;
  unprocessedRecords: PayrollRecord[];
  processedRecords: PayrollRecord[];
  loading: boolean;
  error: string | null;
}

const initialState: PayrollState = {
  records: [],
  summary: null,
  unprocessedRecords: [],
  processedRecords: [],
  loading: false,
  error: null,
};

export const generatePayroll = createAsyncThunk(
  'payroll/generate',
  async (data: { payPeriodStart: string; payPeriodEnd: string; payDate: string; employeeIds?: number[] }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('PayPeriodStart', data.payPeriodStart);
      formData.append('PayPeriodEnd', data.payPeriodEnd);
      formData.append('PayDate', data.payDate);
      if (data.employeeIds) {
        data.employeeIds.forEach(id => formData.append('EmployeeIds', id.toString()));
      }
      
      const response = await api.post('/payroll/generate', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const generatePayrollForAll = createAsyncThunk(
  'payroll/generateAll',
  async (data: { payPeriodStart: string; payPeriodEnd: string; payDate: string }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('PayPeriodStart', data.payPeriodStart);
      formData.append('PayPeriodEnd', data.payPeriodEnd);
      formData.append('PayDate', data.payDate);
      
      const response = await api.post('/payroll/generate/all', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const fetchPayrollSummary = createAsyncThunk(
  'payroll/fetchSummary',
  async (data: { payPeriodStart: string; payPeriodEnd: string }) => {
    const response = await api.get(`/payroll/summary?payPeriodStart=${data.payPeriodStart}&payPeriodEnd=${data.payPeriodEnd}`);
    return response.data;
  }
);

export const fetchMyPayroll = createAsyncThunk(
  'payroll/fetchMy',
  async () => {
    console.log('Making API call to /payroll/my-payroll');
    const response = await api.get('/payroll/my-payroll');
    console.log('My payroll response:', response.data);
    return response.data;
  }
);

export const fetchEmployeePayroll = createAsyncThunk(
  'payroll/fetchEmployee',
  async (data: { employeeId: number; payPeriodStart: string; payPeriodEnd: string }) => {
    const response = await api.get(`/payroll/employee/${data.employeeId}?payPeriodStart=${data.payPeriodStart}&payPeriodEnd=${data.payPeriodEnd}`);
    return response.data;
  }
);

export const fetchUnprocessedPayrolls = createAsyncThunk(
  'payroll/fetchUnprocessed',
  async () => {
    console.log('Making API call to /payroll/unprocessed');
    const response = await api.get('/payroll/unprocessed');
    console.log('Unprocessed payrolls response:', response.data);
    return response.data;
  }
);

export const fetchProcessedPayrolls = createAsyncThunk(
  'payroll/fetchProcessed',
  async (data: { payPeriodStart: string; payPeriodEnd: string }) => {
    console.log('Fetching processed payrolls - trying unprocessed endpoint first to see all records');
    try {
      // First get unprocessed to see what's available
      const unprocessedResponse = await api.get('/payroll/unprocessed');
      console.log('Unprocessed records:', unprocessedResponse.data);
      
      // Then try summary for the date range
      const summaryResponse = await api.get(`/payroll/summary?payPeriodStart=${data.payPeriodStart}&payPeriodEnd=${data.payPeriodEnd}`);
      console.log('Summary response for date range:', summaryResponse.data);
      
      // Filter processed records from summary
      const processedRecords = summaryResponse.data.payrollRecords?.filter((record: any) => {
        console.log(`Record ${record.payrollRecordId}: isProcessed=${record.isProcessed}, period=${record.payPeriodStart}`);
        return record.isProcessed;
      }) || [];
      
      console.log('Final filtered processed records:', processedRecords);
      return processedRecords;
    } catch (error) {

      throw error;
    }
  }
);

export const processPayroll = createAsyncThunk(
  'payroll/process',
  async (payrollRecordId: number, { rejectWithValue }) => {
    try {
      const response = await api.put(`/payroll/${payrollRecordId}/process`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const payrollSlice = createSlice({
  name: 'payroll',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSummary: (state) => {
      state.summary = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generatePayroll.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(generatePayroll.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload;
      })
      .addCase(generatePayroll.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to generate payroll';
      })
      .addCase(generatePayrollForAll.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(generatePayrollForAll.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload;
      })
      .addCase(generatePayrollForAll.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to generate payroll for all employees';
      })
      .addCase(fetchPayrollSummary.fulfilled, (state, action) => {
        state.summary = action.payload;
      })
      .addCase(fetchMyPayroll.fulfilled, (state, action) => {
        state.records = action.payload;
      })
      .addCase(fetchEmployeePayroll.fulfilled, (state, action) => {
        const index = state.records.findIndex(r => r.payrollRecordId === action.payload.payrollRecordId);
        if (index !== -1) {
          state.records[index] = action.payload;
        } else {
          state.records.push(action.payload);
        }
      })
      .addCase(fetchUnprocessedPayrolls.fulfilled, (state, action) => {
        state.unprocessedRecords = action.payload;
      })
      .addCase(fetchProcessedPayrolls.fulfilled, (state, action) => {
        state.processedRecords = action.payload;
      })
      .addCase(processPayroll.fulfilled, (state, action) => {
        const index = state.unprocessedRecords.findIndex(r => r.payrollRecordId === action.payload.payrollRecordId);
        if (index !== -1) {
          state.unprocessedRecords[index] = action.payload;
        }
        if (state.summary) {
          const summaryIndex = state.summary.payrollRecords.findIndex(r => r.payrollRecordId === action.payload.payrollRecordId);
          if (summaryIndex !== -1) {
            state.summary.payrollRecords[summaryIndex] = action.payload;
          }
        }
      });
  },
});

export const { clearError, clearSummary } = payrollSlice.actions;
export default payrollSlice.reducer;