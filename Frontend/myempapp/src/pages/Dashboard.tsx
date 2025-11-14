import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  Avatar,
  LinearProgress,
} from '@mui/material';
import {
  AccessTime,
  BeachAccess,
  Work,
  Receipt,
  TrendingUp,
  Payment,
  People,
  Assignment,
  ExitToApp,
  AttachMoney,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../hooks';
import { checkInOut, fetchTodayAttendance, clearError, clearMessage } from '../store/slices/attendanceSlice';
import { fetchLeaveRequests } from '../store/slices/leaveSlice';
import { fetchEmployeeProjects } from '../store/slices/projectSlice';
import { fetchMyClaims } from '../store/slices/expenseSlice';
import api from '../services/api';
import { toast } from 'react-toastify';

interface DashboardStats {
  totalEmployees?: number;
  activeProjects?: number;
  pendingLeaves?: number;
  pendingExpenses?: number;
  todayAttendance?: number;
  monthlyPayroll?: number;
  pendingResignations?: number;
  performanceReviews?: number;
  teamMembers?: number;
  newHires?: number;
  offboardingProcesses?: number;
}

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { todayRecord, error, message } = useAppSelector((state) => state.attendance);
  const { requests: leaveRequests } = useAppSelector((state) => state.leave);
  const { employeeProjects } = useAppSelector((state) => state.project);
  const { myClaims } = useAppSelector((state) => state.expense);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({});
  const [loading, setLoading] = useState(false);


  // Dashboard stats are now loaded in Layout component
  // useEffect(() => {
  //   if (user?.employeeId) {
  //     fetchDashboardStats();
  //   }
  // }, [user?.employeeId]);

  const fetchDashboardStats = async () => {
    if (!user?.role) return;
    
    setLoading(true);
    try {
      let endpoint = '';
      switch (user.role) {
        case 'Admin':
          endpoint = '/dashboard/admin-stats';
          break;
        case 'HR':
          endpoint = '/dashboard/hr-stats';
          break;
        case 'Manager':
          endpoint = '/dashboard/manager-stats';
          break;
        default:
          return;
      }
      
      const response = await api.get(endpoint);
      setDashboardStats(response.data);
    } catch (error) {

    } finally {
      setLoading(false);
    }
  };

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
      // Refresh today's attendance data
      dispatch(fetchTodayAttendance());
    } catch (error: any) {
      // Error handling is done in the slice
    }
  };

  const pendingLeaves = leaveRequests.filter(req => req.status === 'Pending').length;
  const activeProjects = employeeProjects.filter(proj => proj.status === 'Active').length;
  const pendingClaims = myClaims.filter(claim => claim.status === 'Pending').length;

  const StatCard = ({ title, value, icon, color, subtitle }: any) => (
    <Card sx={{ 
      height: '100%', 
      minHeight: { xs: '120px', sm: '140px', md: '160px' },
      background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
      border: `1px solid ${color}30`,
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': {
        transform: { xs: 'none', sm: 'translateY(-4px)' },
        boxShadow: `0 8px 25px ${color}20`
      }
    }}>
      <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
        <Box 
          display="flex" 
          alignItems="center" 
          justifyContent="space-between" 
          mb={{ xs: 1, sm: 2 }}
          flexDirection={{ xs: 'column', sm: 'row' }}
          textAlign={{ xs: 'center', sm: 'left' }}
        >
          <Box sx={{ mb: { xs: 1, sm: 0 } }}>
            <Typography 
              variant="h6" 
              color="textSecondary" 
              gutterBottom
              sx={{ fontSize: { xs: '0.8rem', sm: '1rem', md: '1.1rem' } }}
            >
              {title}
            </Typography>
            <Typography 
              variant="h3" 
              sx={{ 
                color, 
                fontWeight: 'bold',
                fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }
              }}
            >
              {loading ? '...' : value}
            </Typography>
            <Typography 
              variant="body2" 
              color="textSecondary"
              sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' } }}
            >
              {subtitle}
            </Typography>
          </Box>
          <Avatar sx={{ 
            bgcolor: color, 
            width: { xs: 40, sm: 48, md: 56 }, 
            height: { xs: 40, sm: 48, md: 56 }
          }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const getRoleBasedStats = () => {
    if (user?.role === 'Admin') {
      return [
        { title: 'Total Employees', value: dashboardStats.totalEmployees || 0, icon: <People />, color: '#1976d2', subtitle: 'Active workforce' },
        { title: 'Active Projects', value: dashboardStats.activeProjects || 0, icon: <Work />, color: '#388e3c', subtitle: 'In progress' },
        { title: 'Pending Leaves', value: dashboardStats.pendingLeaves || 0, icon: <BeachAccess />, color: '#f57c00', subtitle: 'Awaiting approval' },
        { title: 'Monthly Payroll', value: `₹${(dashboardStats.monthlyPayroll || 0).toLocaleString()}`, icon: <AttachMoney />, color: '#7b1fa2', subtitle: 'Current month' },
        { title: 'Today Attendance', value: dashboardStats.todayAttendance || 0, icon: <AccessTime />, color: '#0288d1', subtitle: 'Checked in today' },
        { title: 'Pending Expenses', value: dashboardStats.pendingExpenses || 0, icon: <Receipt />, color: '#d32f2f', subtitle: 'Awaiting approval' },
        { title: 'Resignations', value: dashboardStats.pendingResignations || 0, icon: <ExitToApp />, color: '#5d4037', subtitle: 'Pending processing' },
        { title: 'Performance Reviews', value: dashboardStats.performanceReviews || 0, icon: <TrendingUp />, color: '#303f9f', subtitle: 'This month' }
      ];
    } else if (user?.role === 'HR') {
      return [
        { title: 'Total Employees', value: dashboardStats.totalEmployees || 0, icon: <People />, color: '#1976d2', subtitle: 'Active workforce' },
        { title: 'Pending Leaves', value: dashboardStats.pendingLeaves || 0, icon: <BeachAccess />, color: '#f57c00', subtitle: 'Awaiting approval' },
        { title: 'New Hires', value: dashboardStats.newHires || 0, icon: <Assignment />, color: '#388e3c', subtitle: 'This month' },
        { title: 'Resignations', value: dashboardStats.pendingResignations || 0, icon: <ExitToApp />, color: '#5d4037', subtitle: 'Pending processing' },
        { title: 'Performance Reviews', value: dashboardStats.performanceReviews || 0, icon: <TrendingUp />, color: '#303f9f', subtitle: 'This month' },
        { title: 'Offboarding', value: dashboardStats.offboardingProcesses || 0, icon: <ExitToApp />, color: '#d32f2f', subtitle: 'In progress' }
      ];
    } else if (user?.role === 'Manager') {
      return [
        { title: 'Team Members', value: dashboardStats.teamMembers || 0, icon: <People />, color: '#1976d2', subtitle: 'Direct reports' },
        { title: 'Active Projects', value: dashboardStats.activeProjects || 0, icon: <Work />, color: '#388e3c', subtitle: 'Team projects' },
        { title: 'Pending Leaves', value: dashboardStats.pendingLeaves || 0, icon: <BeachAccess />, color: '#f57c00', subtitle: 'Team requests' },
        { title: 'Team Attendance', value: dashboardStats.todayAttendance || 0, icon: <AccessTime />, color: '#0288d1', subtitle: 'Present today' },
        { title: 'Pending Expenses', value: dashboardStats.pendingExpenses || 0, icon: <Receipt />, color: '#d32f2f', subtitle: 'Team claims' },
        { title: 'Performance Reviews', value: dashboardStats.performanceReviews || 0, icon: <TrendingUp />, color: '#303f9f', subtitle: 'Team reviews' }
      ];
    } else {
      return [
        { title: 'Leave Requests', value: pendingLeaves, icon: <BeachAccess />, color: '#f57c00', subtitle: 'Pending requests' },
        { title: 'Active Projects', value: activeProjects, icon: <Work />, color: '#388e3c', subtitle: 'Currently assigned' },
        { title: 'Expense Claims', value: pendingClaims, icon: <Receipt />, color: '#d32f2f', subtitle: 'Pending approval' }
      ];
    }
  };

  return (
    <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
      <Box sx={{ mb: { xs: 2, sm: 3, md: 4 } }}>
        <Typography 
          variant="h3" 
          sx={{ 
            fontWeight: 'bold', 
            color: '#1976d2', 
            mb: 1,
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem', lg: '3rem' }
          }}
        >
          Welcome back, {user?.username}! 👋
        </Typography>
        <Typography 
          variant="h6" 
          color="textSecondary"
          sx={{
            fontSize: { xs: '0.9rem', sm: '1rem', md: '1.1rem' }
          }}
        >
          Here's what's happening in your organization today
        </Typography>
      </Box>
      
      <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
        {getRoleBasedStats().map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} lg={3} xl={2} key={index}>
            <StatCard {...stat} />
          </Grid>
        ))}
        
        {/* Employee Attendance Card - Show for all roles */}
        {user?.role === 'Employee' && (
          <Grid item xs={12} sm={12} md={8} lg={6}>
            <Card sx={{ 
              background: 'linear-gradient(135deg, #1976d215 0%, #1976d205 100%)',
              border: '1px solid #1976d230',
              minHeight: { xs: 'auto', sm: '200px' }
            }}>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Box display="flex" alignItems="center" mb={{ xs: 1, sm: 2 }}>
                  <AccessTime sx={{ color: '#1976d2', mr: 1, fontSize: { xs: '1.2rem', sm: '1.5rem' } }} />
                  <Typography 
                    variant="h6"
                    sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                  >
                    Today's Attendance
                  </Typography>
                </Box>
                {todayRecord ? (
                  <Box>
                    <Typography 
                      variant="body2"
                      sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' }, mb: 0.5 }}
                    >
                      Check-in: {todayRecord.checkInTime ? new Date(todayRecord.checkInTime).toLocaleTimeString() : 'Not checked in'}
                    </Typography>
                    <Typography 
                      variant="body2"
                      sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' }, mb: 1 }}
                    >
                      Check-out: {todayRecord.checkOutTime ? new Date(todayRecord.checkOutTime).toLocaleTimeString() : 'Not checked out'}
                    </Typography>
                    <Chip 
                      label={todayRecord.status} 
                      color={todayRecord.status === 'OnTime' ? 'success' : 'warning'}
                      size={window.innerWidth < 600 ? 'small' : 'medium'}
                      sx={{ mt: 1 }}
                    />
                  </Box>
                ) : (
                  <Typography 
                    variant="body2" 
                    color="textSecondary"
                    sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                  >
                    No attendance record for today
                  </Typography>
                )}
                <Button
                  variant="contained"
                  fullWidth
                  sx={{ 
                    mt: { xs: 1.5, sm: 2 },
                    py: { xs: 1, sm: 1.5 },
                    fontSize: { xs: '0.8rem', sm: '0.875rem' }
                  }}
                  onClick={handleCheckInOut}
                >
                  {todayRecord?.checkInTime && !todayRecord?.checkOutTime ? 'Check Out' : 'Check In'}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default Dashboard;