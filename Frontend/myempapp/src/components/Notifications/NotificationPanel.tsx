import React, { useState } from 'react';
import {
  Menu,
  MenuItem,
  Typography,
  Box,
  IconButton,
  Divider,
  List,
  ListItem,
  ListItemText,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Close, MarkEmailRead } from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../../hooks';
import { markNotificationAsRead, markAllAsRead } from '../../store/slices/notificationSlice';
import { Notification } from '../../types';

interface NotificationPanelProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ anchorEl, open, onClose }) => {
  const dispatch = useAppDispatch();
  const { notifications } = useAppSelector((state) => state.notification);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  const handleMarkAsRead = (notificationId: number) => {
    dispatch(markNotificationAsRead(notificationId));
  };

  const handleNotificationClick = (notification: Notification) => {
    setSelectedNotification(notification);
    if (!notification.isRead) {
      handleMarkAsRead(notification.notificationId);
    }
  };

  const handleCloseDialog = () => {
    setSelectedNotification(null);
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsRead());
  };

  const unreadNotifications = notifications.filter(n => !n.isRead);

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { width: 400, maxHeight: 500 }
      }}
    >
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">Notifications</Typography>
        <Box>
          {unreadNotifications.length > 0 && (
            <Button
              size="small"
              startIcon={<MarkEmailRead />}
              onClick={handleMarkAllAsRead}
            >
              Mark All Read
            </Button>
          )}
          <IconButton onClick={onClose}>
            <Close />
          </IconButton>
        </Box>
      </Box>
      <Divider />
      
      {notifications.length === 0 ? (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="textSecondary">No notifications</Typography>
        </Box>
      ) : (
        <List sx={{ maxHeight: 400, overflow: 'auto' }}>
          {notifications.map((notification) => (
            <ListItem
              key={notification.notificationId}
              sx={{
                backgroundColor: notification.isRead ? 'transparent' : 'action.hover',
                cursor: 'pointer',
              }}
              onClick={() => handleNotificationClick(notification)}
            >
              <ListItemText
                primary={notification.title}
                secondary={
                  <>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'rgba(0, 0, 0, 0.6)' }}>
                      {notification.message}
                    </span>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(0, 0, 0, 0.6)' }}>
                      {(() => {
                        try {
                          const date = new Date(notification.createdAt);
                          return isNaN(date.getTime()) ? 'Recently' : date.toLocaleString();
                        } catch {
                          return 'Recently';
                        }
                      })()}
                    </span>
                  </>
                }
              />
            </ListItem>
          ))}
        </List>
      )}
      
      <Dialog
        open={!!selectedNotification}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: '#FFDE21',
            color: 'black',
          }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {selectedNotification?.title}
          <IconButton onClick={handleCloseDialog} sx={{ color: 'black' }}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', mb: 2 }}>
            {selectedNotification?.message}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {selectedNotification && (() => {
              try {
                const date = new Date(selectedNotification.createdAt);
                return isNaN(date.getTime()) ? 'Recently' : date.toLocaleString();
              } catch {
                return 'Recently';
              }
            })()}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} sx={{ color: 'black' }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Menu>
  );
};

export default NotificationPanel;