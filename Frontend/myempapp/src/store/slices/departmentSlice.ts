import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { CreateDepartmentRequest, UpdateDepartmentRequest } from '../../types/index';
import type { Department } from '../../types/index';
import api from '../../services/api';

interface DepartmentState {
  departments: Department[];
  selectedDepartment: Department | null;
  loading: boolean;
  error: string | null;
}

const initialState: DepartmentState = {
  departments: [],
  selectedDepartment: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchDepartments = createAsyncThunk(
  'department/fetchDepartments',
  async () => {
    const response = await api.get('/department');
    return response.data;
  }
);

export const createDepartment = createAsyncThunk(
  'department/createDepartment',
  async (departmentData: CreateDepartmentRequest) => {
    const response = await api.post('/department', {
      name: departmentData.name,
      description: departmentData.description || ''
    });
    return response.data;
  }
);

export const updateDepartment = createAsyncThunk(
  'department/updateDepartment',
  async ({ id, data }: { id: number; data: UpdateDepartmentRequest }) => {
    const response = await api.put(`/department/${id}`, {
      name: data.name || '',
      description: data.description || ''
    });
    return response.data;
  }
);

export const deleteDepartment = createAsyncThunk(
  'department/deleteDepartment',
  async (id: number) => {
    await api.delete(`/department/${id}`);
    return id;
  }
);

const departmentSlice = createSlice({
  name: 'department',
  initialState,
  reducers: {
    selectDepartment: (state, action: PayloadAction<Department | null>) => {
      state.selectedDepartment = action.payload;
    },
    clearDepartmentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.loading = false;
        state.departments = action.payload;
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch departments';
      })
      .addCase(createDepartment.fulfilled, (state, action) => {
        state.departments.push(action.payload);
      })
      .addCase(updateDepartment.fulfilled, (state, action) => {
        const index = state.departments.findIndex(d => d.departmentId === action.payload.departmentId);
        if (index !== -1) {
          state.departments[index] = action.payload;
        }
      })
      .addCase(deleteDepartment.fulfilled, (state, action) => {
        state.departments = state.departments.filter(d => d.departmentId !== action.payload);
      });
  },
});

export const {
  selectDepartment,
  clearDepartmentError,
} = departmentSlice.actions;

// For backward compatibility
export const fetchDepartmentsStart = fetchDepartments;
export const deleteDepartmentStart = deleteDepartment;

export default departmentSlice.reducer;