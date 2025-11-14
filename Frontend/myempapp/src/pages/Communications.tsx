import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  TextField,
  Typography,
  List,
  ListItem,
  ListItemText,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Avatar,
  Badge,
  Tabs,
  Tab,
  Checkbox,
  FormControlLabel,
  Autocomplete,
  Paper,
  IconButton,
  Tooltip,
} from '@mui/material';
import { 
  Add, 
  Send, 
  Message, 
  Announcement, 
  Notifications, 
  Campaign, 
  Group, 
  Person, 
  Business,
  Refresh,
  MarkEmailRead,
  MarkEmailUnread
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../hooks';
import { 
  fetchCommunications, 
  fetchDashboard, 
  fetchContacts, 
  fetchMyCommunications,
  sendMessage, 
  markAsRead 
} from '../store/slices/communicationSlice';
import { toast } from 'react-toastify';
import { Communication, Contact } from '../types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const Communications: React.FC = () => {
  const dispatch = useAppDispatch();
  const { 
    messages, 
    dashboard, 
    contacts, 
    myCommunications, 
    unreadCount, 
    loading 
  } = useAppSelector((state) => state.communication);
  const { user } = useAppSelector((state) => state.auth);
  
  const [tabValue, setTabValue] = useState(0);
  const [open, setOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Communication | null>(null);
  const [formData, setFormData] = useState({
    type: '',
    subject: '',
    content: '',
    recipientIds: [] as number[],
    recipientGroup: '',
    projectId: undefined as number | undefined,
  });
  const [selectedContacts, setSelectedContacts] = useState<Contact[]>([]);

  useEffect(() => {
    dispatch(fetchDashboard());
    dispatch(fetchContacts());
    dispatch(fetchCommunications());
    dispatch(fetchMyCommunications());
  }, [dispatch]);

  const handleSubmit = async () => {
    try {
      const messageData = {
        type: formData.type,
        subject: formData.subject,
        content: formData.content,
        recipientIds: formData.recipientGroup ? undefined : selectedContacts.map(c => c.employeeId),
        recipientGroup: formData.recipientGroup || undefined,
        projectId: formData.projectId,
      };

      await dispatch(sendMessage(messageData)).unwrap();
      
      toast.success('Message sent successfully');
      setOpen(false);
      resetForm();
      dispatch(fetchDashboard());
      dispatch(fetchMyCommunications());
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const resetForm = () => {
    setFormData({
      type: '',
      subject: '',
      content: '',
      recipientIds: [],
      recipientGroup: '',
      projectId: undefined,
    });
    setSelectedContacts([]);
  };

  const handleMarkAsRead = async (communicationId: number) => {
    try {
      await dispatch(markAsRead(communicationId)).unwrap();
    } catch (error) {

    }
  };

  const handleMessageClick = (message: Communication) => {
    setSelectedMessage(message);
    setDetailOpen(true);
    if (!message.isRead) {
      handleMarkAsRead(message.communicationId);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Announcement': return 'primary';
      case 'Notification': return 'info';
      case 'Broadcast': return 'secondary';
      case 'TeamMessage': return 'success';
      case 'DirectMessage': return 'warning';
      case 'HRRequest': return 'error';
      default: return 'default';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Announcement': return <Announcement />;
      case 'Notification': return <Notifications />;
      case 'Broadcast': return <Campaign />;
      case 'TeamMessage': return <Group />;
      case 'DirectMessage': return <Person />;
      case 'HRRequest': return <Business />;
      default: return <Message />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const canSendMessages = user?.role === 'Admin' || user?.role === 'HR' || user?.role === 'Manager';

  const renderMessageList = (messageList: Communication[], title: string) => (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
        <List>
          {messageList.length === 0 ? (
            <ListItem>
              <ListItemText primary="No messages" secondary="No messages in this category." />
            </ListItem>
          ) : (
            messageList.map((message, index) => (
              <React.Fragment key={message.communicationId}>
                <ListItem
                  alignItems="flex-start"
                  sx={{ 
                    cursor: 'pointer',
                    backgroundColor: message.isRead ? 'transparent' : 'action.hover',
                    '&:hover': { backgroundColor: 'action.selected' }
                  }}
                  onClick={() => handleMessageClick(message)}
                >
                  <Avatar sx={{ mr: 2, mt: 1 }}>
                    {getTypeIcon(message.type)}
                  </Avatar>
                  <ListItemText
                    primary={
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle1" component="span" fontWeight={message.isRead ? 'normal' : 'bold'}>
                          {message.subject}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Chip 
                            label={message.typeText}
                            color={getTypeColor(message.type)}
                            size="small"
                          />
                          <Tooltip title={message.isRead ? 'Mark as unread' : 'Mark as read'}>
                            <IconButton size="small" onClick={(e) => {
                              e.stopPropagation();
                              handleMarkAsRead(message.communicationId);
                            }}>
                              {message.isRead ? <MarkEmailUnread /> : <MarkEmailRead />}
                            </IconButton>
                          </Tooltip>
                          <Typography variant="caption" color="textSecondary">
                            {formatDate(message.postedDate)}
                          </Typography>
                        </Box>
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                          {message.content}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          From: {message.authorName}
                        </Typography>
                        {message.hasAttachment && (
                          <Chip label="Has Attachment" size="small" sx={{ ml: 1 }} />
                        )}
                      </Box>
                    }
                  />
                </ListItem>
                {index < messageList.length - 1 && <Divider variant="inset" component="li" />}
              </React.Fragment>
            ))
          )}
        </List>
      </CardContent>
    </Card>
  );

  const getContactOptions = () => {
    if (!contacts) return [];
    
    const allContacts = [
      ...(contacts.manager ? [contacts.manager] : []),
      ...contacts.teamMembers,
      ...contacts.hrTeam,
      ...contacts.allEmployees,
      ...contacts.managers,
      ...contacts.admins,
      ...contacts.departmentMembers,
    ];
    
    // Remove duplicates
    const uniqueContacts = allContacts.filter((contact, index, self) => 
      index === self.findIndex(c => c.employeeId === contact.employeeId)
    );
    
    return uniqueContacts;
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center">
          <Typography variant="h4">Communications</Typography>
          {unreadCount > 0 && (
            <Badge badgeContent={unreadCount} color="error" sx={{ ml: 2 }}>
              <Message />
            </Badge>
          )}
        </Box>
        <Box>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => {
              dispatch(fetchDashboard());
              dispatch(fetchCommunications());
              dispatch(fetchMyCommunications());
            }}
            sx={{ mr: 1 }}
          >
            Refresh
          </Button>
          {canSendMessages && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setOpen(true)}
            >
              Send Message
            </Button>
          )}
        </Box>
      </Box>

      <Paper sx={{ width: '100%' }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Dashboard" />
          <Tab label="All Messages" />
          <Tab label="My Messages" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          {dashboard && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                {renderMessageList(dashboard.announcements, 'Announcements')}
                {renderMessageList(dashboard.notifications, 'Notifications')}
                {renderMessageList(dashboard.broadcasts, 'Broadcasts')}
              </Grid>
              <Grid item xs={12} md={6}>
                {renderMessageList(dashboard.teamMessages, 'Team Messages')}
                {renderMessageList(dashboard.directMessages, 'Direct Messages')}
                {renderMessageList(dashboard.hrRequests, 'HR Requests')}
              </Grid>
            </Grid>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          {renderMessageList(messages, 'All Messages')}
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          {renderMessageList(myCommunications, 'My Sent Messages')}
        </TabPanel>
      </Paper>

      {/* Message Detail Dialog */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={2}>
            {selectedMessage && getTypeIcon(selectedMessage.type)}
            <Typography variant="h6">{selectedMessage?.subject}</Typography>
            {selectedMessage && (
              <Chip 
                label={selectedMessage.typeText}
                color={getTypeColor(selectedMessage.type)}
                size="small"
              />
            )}
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedMessage && (
            <Box>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                From: {selectedMessage.authorName} | {formatDate(selectedMessage.postedDate)}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                {selectedMessage.content}
              </Typography>
              {selectedMessage.hasAttachment && (
                <Box mt={2}>
                  <Chip label="Has Attachment" color="info" />
                </Box>
              )}
              {selectedMessage.recipients.length > 0 && (
                <Box mt={3}>
                  <Typography variant="subtitle2" gutterBottom>Recipients:</Typography>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {selectedMessage.recipients.map(recipient => (
                      <Chip 
                        key={recipient.employeeId}
                        label={recipient.employeeName}
                        size="small"
                        color={recipient.isRead ? 'success' : 'default'}
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Send Message Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Send Message</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Message Type</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <MenuItem value="0">Announcement</MenuItem>
                  <MenuItem value="1">Notification</MenuItem>
                  <MenuItem value="2">Broadcast</MenuItem>
                  <MenuItem value="3">Team Message</MenuItem>
                  <MenuItem value="4">Direct Message</MenuItem>
                  <MenuItem value="5">HR Request</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Content"
                multiline
                rows={4}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Recipient Group</InputLabel>
                <Select
                  value={formData.recipientGroup}
                  onChange={(e) => setFormData({ ...formData, recipientGroup: e.target.value })}
                >
                  <MenuItem value="">Select Individual Recipients</MenuItem>
                  <MenuItem value="All">All Employees</MenuItem>
                  <MenuItem value="HR">HR Team</MenuItem>
                  <MenuItem value="Manager">My Manager</MenuItem>
                  <MenuItem value="MyTeam">My Team</MenuItem>
                  <MenuItem value="Managers">All Managers</MenuItem>
                  <MenuItem value="Admins">All Admins</MenuItem>
                  <MenuItem value="MyDepartment">My Department</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {!formData.recipientGroup && (
              <Grid item xs={12}>
                <Autocomplete
                  multiple
                  options={getContactOptions()}
                  getOptionLabel={(option) => `${option.name} (${option.departmentName})`}
                  value={selectedContacts}
                  onChange={(_, newValue) => setSelectedContacts(newValue)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Recipients"
                      placeholder="Choose recipients..."
                    />
                  )}
                />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setOpen(false); resetForm(); }}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained" 
            startIcon={<Send />}
            disabled={!formData.type || !formData.subject || !formData.content || 
              (!formData.recipientGroup && selectedContacts.length === 0)}
          >
            Send Message
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Action Button for Send Message */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
        }}
      >
        <Button
          variant="contained"
          size="large"
          startIcon={<Send />}
          onClick={() => setOpen(true)}
          sx={{
            borderRadius: '50px',
            px: 3,
            py: 1.5,
            fontSize: '1.1rem',
            boxShadow: 3,
            '&:hover': {
              boxShadow: 6,
            },
          }}
        >
          Send Message
        </Button>
      </Box>
    </Box>
  );
};

export default Communications;