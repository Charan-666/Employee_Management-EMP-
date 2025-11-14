import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { Employee } from '../../types';

interface EmployeeState {
  employees: Employee[];
  currentEmployee: Employee | null;
  loading: boolean;
  error: string | null;
}

const initialState: EmployeeState = {
  employees: [],
  currentEmployee: null,
  loading: false,
  error: null,
};

// Thunks
export const fetchEmployees = createAsyncThunk(
  'employee/fetchEmployees',
  async () => {
    const response = await api.get('/employee');
    return response.data;
  }
);

export const fetchEmployeeById = createAsyncThunk(
  'employee/fetchEmployeeById',
  async (id: number) => {
    const response = await api.get(`/employee/${id}`);
    return response.data;
  }
);



export const updateEmployee = createAsyncThunk(
  'employee/updateEmployee',
  async ({ id, data }: { id: number; data: any }) => {
    const formData = new FormData();
    formData.append('firstName', data.firstName || '');
    formData.append('lastName', data.lastName || '');
    formData.append('email', data.email || '');
    formData.append('departmentId', data.departmentId?.toString() || '1');
    formData.append('designationId', data.designationId?.toString() || '1');
    formData.append('dateOfJoining', data.dateOfJoining || new Date().toISOString());
    if (data.managerId) formData.append('managerId', data.managerId.toString());
    const response = await api.put(`/employee/${id}`, formData);
    return response.data;
  }
);

export const deleteEmployee = createAsyncThunk(
  'employee/deleteEmployee',
  async (id: number) => {
    await api.delete(`/employee/${id}`);
    return id;
  }
);

export const adminResetPassword = createAsyncThunk(
  'employee/adminResetPassword',
  async ({ employeeId, newPassword }: { employeeId: number; newPassword: string }) => {
    const response = await api.post('/auth/admin-reset-password', { employeeId, newPassword });
    return response.data;
  }
);



const employeeSlice = createSlice({
  name: 'employee',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentEmployee: (state, action) => {
      state.currentEmployee = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = action.payload;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch employees';
      })
      .addCase(fetchEmployeeById.fulfilled, (state, action) => {
        state.currentEmployee = action.payload;
      })

      .addCase(updateEmployee.fulfilled, (state, action) => {
        const index = state.employees.findIndex(emp => emp.employeeId === action.payload.employeeId);
        if (index !== -1) {
          state.employees[index] = action.payload;
        }
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.employees = state.employees.filter(emp => emp.employeeId !== action.payload);
      });
  },
});

export const { clearError, setCurrentEmployee } = employeeSlice.actions;
export default employeeSlice.reducer;