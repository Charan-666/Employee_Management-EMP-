import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { Communication, CommunicationDashboard, ContactsResponse, CreateCommunicationRequest } from '../../types';

interface CommunicationState {
  messages: Communication[];
  dashboard: CommunicationDashboard | null;
  contacts: ContactsResponse | null;
  myCommunications: Communication[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
}

const initialState: CommunicationState = {
  messages: [],
  dashboard: null,
  contacts: null,
  myCommunications: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

export const fetchCommunications = createAsyncThunk(
  'communication/fetchCommunications',
  async () => {
    const response = await api.get('/communication');
    return response.data;
  }
);

export const fetchDashboard = createAsyncThunk(
  'communication/fetchDashboard',
  async () => {
    const response = await api.get('/communication/dashboard');
    return response.data;
  }
);

export const fetchContacts = createAsyncThunk(
  'communication/fetchContacts',
  async () => {
    const response = await api.get('/communication/contacts');
    return response.data;
  }
);

export const fetchMyCommunications = createAsyncThunk(
  'communication/fetchMyCommunications',
  async () => {
    const response = await api.get('/communication/my');
    return response.data;
  }
);

export const sendMessage = createAsyncThunk(
  'communication/sendMessage',
  async (messageData: CreateCommunicationRequest) => {
    const formData = new FormData();
    formData.append('Type', messageData.type);
    formData.append('Subject', messageData.subject);
    formData.append('Content', messageData.content);
    
    if (messageData.recipientIds && messageData.recipientIds.length > 0) {
      messageData.recipientIds.forEach(id => {
        formData.append('RecipientIds', id.toString());
      });
    }
    
    if (messageData.recipientGroup) {
      formData.append('RecipientGroup', messageData.recipientGroup);
    }
    
    if (messageData.projectId) {
      formData.append('ProjectId', messageData.projectId.toString());
    }
    
    const response = await api.post('/communication', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
);

export const markAsRead = createAsyncThunk(
  'communication/markAsRead',
  async (communicationId: number) => {
    const response = await api.put(`/communication/${communicationId}/read`);
    return { communicationId, ...response.data };
  }
);

const communicationSlice = createSlice({
  name: 'communication',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommunications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCommunications.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
      })
      .addCase(fetchCommunications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch communications';
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.dashboard = action.payload;
        state.unreadCount = action.payload.unreadCount;
      })
      .addCase(fetchContacts.fulfilled, (state, action) => {
        state.contacts = action.payload;
      })
      .addCase(fetchMyCommunications.fulfilled, (state, action) => {
        state.myCommunications = action.payload;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.messages.unshift(action.payload);
        state.myCommunications.unshift(action.payload);
      })
      .addCase(markAsRead.fulfilled, (state, action) => {
        const updateMessage = (msg: Communication) => {
          if (msg.communicationId === action.payload.communicationId) {
            msg.isRead = true;
            msg.dateRead = new Date().toISOString();
          }
        };
        state.messages.forEach(updateMessage);
        if (state.dashboard) {
          state.dashboard.announcements.forEach(updateMessage);
          state.dashboard.notifications.forEach(updateMessage);
          state.dashboard.broadcasts.forEach(updateMessage);
          state.dashboard.teamMessages.forEach(updateMessage);
          state.dashboard.directMessages.forEach(updateMessage);
          state.dashboard.hrRequests.forEach(updateMessage);
          state.dashboard.recentCommunications.forEach(updateMessage);
          state.dashboard.unreadCount = Math.max(0, state.dashboard.unreadCount - 1);
        }
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      });
  },
});

export const { clearError } = communicationSlice.actions;
export default communicationSlice.reducer;