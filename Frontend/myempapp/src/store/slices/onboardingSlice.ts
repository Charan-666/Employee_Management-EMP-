import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface OnboardingState {
  loading: boolean;
  error: string | null;
  onboardingResponse: any | null;
}

const initialState: OnboardingState = {
  loading: false,
  error: null,
  onboardingResponse: null,
};

export const initiateOnboarding = createAsyncThunk(
  'onboarding/initiate',
  async (data: {
    firstName: string;
    lastName: string;
    email: string;
    departmentId: number;
    designationId: number;
    role: string;
    baseSalary: number;
    dateOfJoining: string;
    managerId?: number;
  }) => {
    const formData = new FormData();
    formData.append('FirstName', data.firstName);
    formData.append('LastName', data.lastName);
    formData.append('Email', data.email);
    formData.append('DepartmentId', data.departmentId.toString());
    formData.append('DesignationId', data.designationId.toString());
    formData.append('Role', data.role);
    formData.append('BaseSalary', data.baseSalary.toString());
    formData.append('DateOfJoining', data.dateOfJoining);
    if (data.managerId) {
      formData.append('ManagerId', data.managerId.toString());
    }
    
    const response = await api.post('/realisticonboarding/initiate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
);

export const completeOnboarding = createAsyncThunk(
  'onboarding/complete',
  async (data: {
    onboardingToken: string;
    newPassword: string;
    confirmPassword: string;
    profilePicture?: File;
  }) => {
    const formData = new FormData();
    formData.append('OnboardingToken', data.onboardingToken);
    formData.append('NewPassword', data.newPassword);
    formData.append('ConfirmPassword', data.confirmPassword);
    if (data.profilePicture) {
      formData.append('ProfilePicture', data.profilePicture);
    }
    
    const response = await api.post('/realisticonboarding/complete', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
);

export const validateOnboardingToken = createAsyncThunk(
  'onboarding/validateToken',
  async (token: string) => {
    const response = await api.get(`/realisticonboarding/validate-token/${token}`);
    return response.data;
  }
);

export const resendOnboardingEmail = createAsyncThunk(
  'onboarding/resendEmail',
  async (employeeId: number) => {
    const response = await api.post(`/realisticonboarding/resend/${employeeId}`);
    return response.data;
  }
);

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearOnboardingResponse: (state) => {
      state.onboardingResponse = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initiateOnboarding.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(initiateOnboarding.fulfilled, (state, action) => {
        state.loading = false;
        state.onboardingResponse = action.payload;
      })
      .addCase(initiateOnboarding.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to initiate onboarding';
      })
      .addCase(completeOnboarding.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(completeOnboarding.fulfilled, (state, action) => {
        state.loading = false;
        state.onboardingResponse = action.payload;
      })
      .addCase(completeOnboarding.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to complete onboarding';
      });
  },
});

export const { clearError, clearOnboardingResponse } = onboardingSlice.actions;
export default onboardingSlice.reducer;