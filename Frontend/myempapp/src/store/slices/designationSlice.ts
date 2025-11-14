import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { CreateDesignationRequest, UpdateDesignationRequest } from '../../types/index';
import type { Designation } from '../../types/index';
import api from '../../services/api';

interface DesignationState {
  designations: Designation[];
  selectedDesignation: Designation | null;
  loading: boolean;
  error: string | null;
}

const initialState: DesignationState = {
  designations: [],
  selectedDesignation: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchDesignations = createAsyncThunk(
  'designation/fetchDesignations',
  async () => {
    const response = await api.get('/designation');
    return response.data;
  }
);

export const createDesignation = createAsyncThunk(
  'designation/createDesignation',
  async (designationData: CreateDesignationRequest) => {
    const response = await api.post('/designation', {
      title: designationData.title,
      responsibilities: designationData.responsibilities || '',
      isManagerial: designationData.isManagerial || false
    });
    return response.data;
  }
);

export const updateDesignation = createAsyncThunk(
  'designation/updateDesignation',
  async ({ id, data }: { id: number; data: UpdateDesignationRequest }) => {
    const response = await api.put(`/designation/${id}`, {
      title: data.title || '',
      responsibilities: data.responsibilities || '',
      isManagerial: data.isManagerial || false
    });
    return response.data;
  }
);

export const deleteDesignation = createAsyncThunk(
  'designation/deleteDesignation',
  async (id: number) => {
    await api.delete(`/designation/${id}`);
    return id;
  }
);

const designationSlice = createSlice({
  name: 'designation',
  initialState,
  reducers: {
    selectDesignation: (state, action: PayloadAction<Designation | null>) => {
      state.selectedDesignation = action.payload;
    },
    clearDesignationError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDesignations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDesignations.fulfilled, (state, action) => {
        state.loading = false;
        state.designations = action.payload;
      })
      .addCase(fetchDesignations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch designations';
      })
      .addCase(createDesignation.fulfilled, (state, action) => {
        state.designations.push(action.payload);
      })
      .addCase(updateDesignation.fulfilled, (state, action) => {
        const index = state.designations.findIndex(d => d.designationId === action.payload.designationId);
        if (index !== -1) {
          state.designations[index] = action.payload;
        }
      })
      .addCase(deleteDesignation.fulfilled, (state, action) => {
        state.designations = state.designations.filter(d => d.designationId !== action.payload);
      });
  },
});

export const {
  selectDesignation,
  clearDesignationError,
} = designationSlice.actions;

// For backward compatibility
export const fetchDesignationsStart = fetchDesignations;

export default designationSlice.reducer;