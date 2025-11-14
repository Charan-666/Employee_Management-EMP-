import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  LinearProgress,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
} from '@mui/material';
import { 
  AccessTime, 
  CheckCircle, 
  ExitToApp, 
  Schedule,
  TrendingUp,
  CalendarToday,
  Timer,
  WorkOff
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAppDispatch, useAppSelector } from '../hooks';
import { checkInOut, fetchAttendanceStats, fetchTodayAttendance, clearError, clearMessage } from '../store/slices/attendanceSlice';
import { toast } from 'react-toastify';

const Attendance: React.FC = () => {
  const dispatch = useAppDispatch();
  const { todayRecord, stats, loading, error, message } = useAppSelector((state) => state.attendance);

  useEffect(() => {
    dispatch(fetchAttendanceStats());
    dispatch(fetchTodayAttendance());
  }, [dispatch]);

  useEffect(() => {
    if (message) {
      toast.success(message);
      dispatch(clearMessage());
    }
  }, [message, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleCheckInOut = async () => {
    try {
      await dispatch(checkInOut()).unwrap();
      // Refresh data after successful check in/out
      dispatch(fetchAttendanceStats());
      dispatch(fetchTodayAttendance());
    } catch (error) {
      // Error is handled by useEffect
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OnTime': return 'success';
      case 'Late': return 'warning';
      case 'Absent': return 'error';
      case 'OnLeave': return 'info';
      default: return 'default';
    }
  };

  const attendancePercentage = stats ? (stats.presentDays / stats.totalDays) * 100 : 0;
  const weeklyData = stats?.weeklyData || [];
  const monthlyStats = stats || {
    totalDays: 0,
    presentDays: 0,
    lateDays: 0,
    absentDays: 0,
    avgHours: 0
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <AccessTime color="primary" />
        Attendance Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Check In/Out Card */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={3}>
                <Schedule color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Today's Attendance</Typography>
              </Box>

              {todayRecord && (
                <Box mb={3}>
                  <Typography variant="h6" gutterBottom color="primary">
                    📋 Today's Status
                  </Typography>
                  
                  <Paper sx={{ p: 2, mt: 2, bgcolor: 'grey.50' }}>
                    <Typography variant="subtitle2" gutterBottom>
                      📊 Attendance Details:
                    </Typography>
                    <Typography variant="body2">
                      🟢 Check-in: {formatTime(todayRecord.checkInTime)}
                    </Typography>
                    {todayRecord.checkOutTime && (
                      <Typography variant="body2">
                        🔴 Check-out: {formatTime(todayRecord.checkOutTime)}
                      </Typography>
                    )}
                    {todayRecord.overtime && (
                      <Typography variant="body2">
                        ⏱️ Overtime: {todayRecord.overtime}
                      </Typography>
                    )}
                    <Box mt={1}>
                      <Chip 
                        label={todayRecord.statusText}
                        color={getStatusColor(todayRecord.statusText)}
                        size="small"
                      />
                    </Box>
                  </Paper>
                </Box>
              )}

              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleCheckInOut}
                disabled={loading}
                startIcon={todayRecord?.checkInTime && !todayRecord?.checkOutTime ? <ExitToApp /> : <CheckCircle />}
                sx={{ py: 2 }}
              >
                {loading ? 'Processing...' : 
                 todayRecord?.checkInTime && !todayRecord?.checkOutTime ? '🚪 Check Out' : '🚀 Check In'}
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly Statistics */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={3}>
                <TrendingUp color="success" sx={{ mr: 1 }} />
                <Typography variant="h6">Monthly Overview</Typography>
              </Box>
              
              <Box mb={3}>
                <Typography variant="body2" gutterBottom>
                  Attendance Rate: {attendancePercentage.toFixed(1)}%
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={attendancePercentage} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.light', color: 'white' }}>
                    <Typography variant="h4">{monthlyStats.presentDays}</Typography>
                    <Typography variant="body2">Present Days</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'warning.light', color: 'white' }}>
                    <Typography variant="h4">{monthlyStats.lateDays}</Typography>
                    <Typography variant="body2">Late Days</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'error.light', color: 'white' }}>
                    <Typography variant="h4">{monthlyStats.absentDays}</Typography>
                    <Typography variant="body2">Absent Days</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'info.light', color: 'white' }}>
                    <Typography variant="h4">{monthlyStats.avgHours}</Typography>
                    <Typography variant="body2">Avg Hours</Typography>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Weekly Hours Chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={3}>
                <CalendarToday color="info" sx={{ mr: 1 }} />
                <Typography variant="h6">This Week's Hours</Typography>
              </Box>
              
              <Box sx={{ width: '100%', height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value, name) => [`${value}h`, 'Hours']}
                      labelFormatter={(label) => `Day: ${label}`}
                    />
                    <Bar 
                      dataKey="hours" 
                      fill="#1976d2"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Info & Policies */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={3}>
                <Timer color="secondary" sx={{ mr: 1 }} />
                <Typography variant="h6">Work Policies</Typography>
              </Box>
              
              <List dense>
                <ListItem>
                  <ListItemIcon><Schedule fontSize="small" /></ListItemIcon>
                  <ListItemText 
                    primary="Work Hours" 
                    secondary="9:00 AM - 5:00 PM" 
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemIcon><AccessTime fontSize="small" /></ListItemIcon>
                  <ListItemText 
                    primary="Late After" 
                    secondary="9:00 AM" 
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemIcon><Timer fontSize="small" /></ListItemIcon>
                  <ListItemText 
                    primary="Overtime" 
                    secondary="After 8 hours" 
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemIcon><WorkOff fontSize="small" /></ListItemIcon>
                  <ListItemText 
                    primary="Break Time" 
                    secondary="1 hour lunch" 
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Attendance;