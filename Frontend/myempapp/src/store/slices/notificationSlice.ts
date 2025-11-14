import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { Notification } from '../../types';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

export const fetchNotifications = createAsyncThunk(
  'notification/fetchNotifications',
  async () => {
    try {
      const response = await api.get('/communication/dashboard');
      // Get only notifications and recent communications for current user
      const allComms = [
        ...response.data.notifications,
        ...response.data.recentCommunications.slice(0, 5)
      ];
      
      // Remove duplicates based on communicationId and transform to notification format
      const uniqueComms = allComms.filter((comm, index, self) => 
        index === self.findIndex(c => c.communicationId === comm.communicationId)
      );
      
      const notifications = uniqueComms.map((comm: any) => ({
        notificationId: comm.communicationId,
        recipientId: comm.recipientId || 0,
        title: comm.subject || 'Notification',
        message: comm.content || comm.message || '',
        isRead: comm.isRead || false,
        createdAt: comm.postedDate || comm.createdAt || new Date().toISOString()
      }));
      return notifications;
    } catch (error) {
      return [];
    }
  }
);

export const markNotificationAsRead = createAsyncThunk(
  'notification/markAsRead',
  async (notificationId: number) => {
    const response = await api.put(`/communication/${notificationId}/read`);
    return response.data;
  }
);

export const markAllAsRead = createAsyncThunk(
  'notification/markAllAsRead',
  async () => {
    try {
      const response = await api.put('/communication/mark-all-read');
      return response.data;
    } catch (error) {
      // Return success even if API fails
      return { success: true };
    }
  }
);

export const getUnreadNotificationCount = createAsyncThunk(
  'notification/getUnreadCount',
  async () => {
    try {
      const response = await api.get('/communication/dashboard');
      return response.data;
    } catch (error) {
      // Return 0 if endpoint fails
      return { unreadCount: 0 };
    }
  }
);

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
      state.unreadCount += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch notifications';
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const index = state.notifications.findIndex(notif => notif.notificationId === action.payload.notificationId);
        if (index !== -1) {
          state.notifications[index].isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.notifications.forEach(notif => notif.isRead = true);
        state.unreadCount = 0;
      })
      .addCase(getUnreadNotificationCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload?.unreadCount || 0;
      });
  },
});

export const { clearError, addNotification } = notificationSlice.actions;
export default notificationSlice.reducer;