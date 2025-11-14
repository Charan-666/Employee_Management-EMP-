import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { PerformanceReview } from '../../types';

interface PerformanceState {
  reviews: PerformanceReview[];
  loading: boolean;
  error: string | null;
}

const initialState: PerformanceState = {
  reviews: [],
  loading: false,
  error: null,
};

export const fetchPerformanceReviews = createAsyncThunk(
  'performance/fetchReviews',
  async (_, { getState }) => {
    const state = getState() as any;
    const currentUser = state.auth.user;
    
    // Get all reviews (for managers this gets their team's reviews)
    const response = await api.get('/performancereview');
    let allReviews = response.data;
    
    // If user is a manager, also get their own performance reviews
    if (currentUser?.role === 'Manager' && currentUser?.employeeId) {
      try {
        const ownReviewsResponse = await api.get(`/performancereview/employee/${currentUser.employeeId}/summary`);
        if (ownReviewsResponse.data?.reviews) {
          // Merge own reviews with team reviews, avoiding duplicates
          const ownReviews = ownReviewsResponse.data.reviews;
          const existingIds = allReviews.map((r: any) => r.reviewId);
          const newReviews = ownReviews.filter((r: any) => !existingIds.includes(r.reviewId));
          allReviews = [...allReviews, ...newReviews];
        }
      } catch (error) {
        console.log('Could not fetch manager own reviews:', error);
      }
    }
    

    return allReviews;
  }
);

export const createPerformanceReview = createAsyncThunk(
  'performance/createReview',
  async (reviewData: any, { rejectWithValue }) => {
    try {

      
      // Create FormData since backend expects [FromForm]
      const formData = new FormData();
      formData.append('EmployeeId', reviewData.EmployeeId.toString());
      formData.append('ProjectId', reviewData.ProjectId.toString());
      formData.append('TechnicalQualityRating', reviewData.TechnicalQualityRating.toString());
      formData.append('CollaborationRating', reviewData.CollaborationRating.toString());
      formData.append('KeyDeliverablesAchieved', reviewData.KeyDeliverablesAchieved || '');
      formData.append('ProjectManagerFeedback', reviewData.ProjectManagerFeedback || '');
      formData.append('EmployeeSelfAppraisal', reviewData.EmployeeSelfAppraisal || '');
      
      const response = await api.post('/performancereview', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error: any) {

      const errorMessage = error.response?.data?.errors 
        ? Object.values(error.response.data.errors).flat().join(', ')
        : error.response?.data?.title || error.message;
      return rejectWithValue(errorMessage);
    }
  }
);

export const fetchEmployeePerformanceSummary = createAsyncThunk(
  'performance/fetchEmployeeSummary',
  async (employeeId: number) => {
    const response = await api.get(`/performancereview/employee/${employeeId}/summary`);
    return response.data;
  }
);

const performanceSlice = createSlice({
  name: 'performance',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPerformanceReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPerformanceReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload;
      })
      .addCase(fetchPerformanceReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch performance reviews';
      })
      .addCase(createPerformanceReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPerformanceReview.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews.push(action.payload);
      })
      .addCase(createPerformanceReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to create performance review';
      });
  },
});

export const { clearError } = performanceSlice.actions;
export default performanceSlice.reducer;