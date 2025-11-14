import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Badge,
  Menu,
  MenuItem,
  TextField,
  InputAdornment,
  Avatar,
  Collapse,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  People,
  AccessTime,
  BeachAccess,
  Work,
  Assessment,
  Message,
  Receipt,
  Payment,
  ExitToApp,
  PersonAdd,
  Email,
  ExpandLess,
  ExpandMore,
  Notifications,
  AccountCircle,
  ChevronLeft,
  ChevronRight,
  Search,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../../hooks';
import { logout } from '../../store/slices/authSlice';
import { fetchNotifications, getUnreadNotificationCount } from '../../store/slices/notificationSlice';
import { fetchLeaveRequests } from '../../store/slices/leaveSlice';
import { fetchEmployeeProjects } from '../../store/slices/projectSlice';
import { fetchMyClaims } from '../../store/slices/expenseSlice';
import { fetchTodayAttendance } from '../../store/slices/attendanceSlice';
import NotificationPanel from '../Notifications/NotificationPanel';
import api from '../../services/api';

// Listen for profile picture updates

const drawerWidth = 240;
const collapsedDrawerWidth = 64;

const menuItems = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/app/dashboard' },
  { 
    text: 'Organization', 
    icon: <People />, 
    roles: ['Admin', 'HR'],
    submenu: [
      { text: 'Employees', path: '/app/employees' },
      { text: 'Departments & Roles', path: '/app/organization' }
    ]
  },
  { 
    text: 'Onboarding', 
    icon: <PersonAdd />, 
    roles: ['Admin', 'HR'],
    submenu: [
      { text: 'Initiate Onboarding', path: '/app/onboarding' },
      { text: 'Resend Emails', path: '/app/resend-onboarding' }
    ]
  },
  { text: 'Attendance', icon: <AccessTime />, path: '/app/attendance' },
  { text: 'Leave Requests', icon: <BeachAccess />, path: '/app/leave-requests' },
  { text: 'Projects', icon: <Work />, path: '/app/projects' },
  { text: 'Performance', icon: <Assessment />, path: '/app/performance' },
  { text: 'Communications', icon: <Message />, path: '/app/communications' },
  { text: 'Expense Claims', icon: <Receipt />, path: '/app/expense-claims' },
  { text: 'Payroll', icon: <Payment />, path: '/app/payroll' },
  { text: 'Offboarding', icon: <ExitToApp />, path: '/app/offboarding' },
];

const Layout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationAnchor, setNotificationAnchor] = useState<null | HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [organizationOpen, setOrganizationOpen] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { unreadCount } = useAppSelector((state) => state.notification);

  useEffect(() => {
    if (user?.employeeId && !dataLoaded) {
      // Single API call to get all dashboard data
      loadAllDashboardData();
      
      // Load user-specific profile picture from localStorage
      const savedProfilePicture = localStorage.getItem(`profilePicture_${user.employeeId}`);
      if (savedProfilePicture) {
        setProfilePicture(savedProfilePicture);
      }
      
      // Listen for profile picture updates
      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === `profilePicture_${user.employeeId}`) {
          setProfilePicture(e.newValue);
        }
      };
      
      window.addEventListener('storage', handleStorageChange);
      return () => window.removeEventListener('storage', handleStorageChange);
    }
  }, [user?.employeeId, dataLoaded]);

  const loadAllDashboardData = async () => {
    try {
      const response = await api.get('/dashboard/all-data');
      const data = response.data;
      
      // Update all slices with the received data
      dispatch({ type: 'notification/setNotifications', payload: data.notifications || [] });
      dispatch({ type: 'notification/setUnreadCount', payload: data.unreadCount || 0 });
      dispatch({ type: 'leave/setRequests', payload: data.leaveRequests || [] });
      dispatch({ type: 'project/setEmployeeProjects', payload: data.projects || [] });
      dispatch({ type: 'expense/setMyClaims', payload: data.claims || [] });
      dispatch({ type: 'attendance/setTodayRecord', payload: data.todayAttendance || null });
      setDataLoaded(true);
    } catch (error) {
      // Fallback to individual calls if unified endpoint fails
      Promise.all([
        dispatch(fetchNotifications()),
        dispatch(getUnreadNotificationCount()),
        dispatch(fetchLeaveRequests()),
        dispatch(fetchEmployeeProjects(user!.employeeId)),
        dispatch(fetchMyClaims()),
        dispatch(fetchTodayAttendance())
      ]).finally(() => {
        setDataLoaded(true);
      });
    }
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuClick = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  const handleOnboardingToggle = () => {
    setOnboardingOpen(!onboardingOpen);
  };

  const handleOrganizationToggle = () => {
    setOrganizationOpen(!organizationOpen);
  };

  const handleSubmenuClick = (item: any) => {
    if (item.text === 'Organization') {
      handleOrganizationToggle();
    } else if (item.text === 'Onboarding') {
      handleOnboardingToggle();
    }
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchor(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    handleProfileMenuClose();
  };

  const filteredMenuItems = menuItems.filter(item => 
    !item.roles || item.roles.includes(user?.role || '')
  );

  const drawer = (
    <Box sx={{ bgcolor: '#FFFACD', height: '100%' }}>
      <Toolbar sx={{ bgcolor: '#FFDE21', color: '#333', justifyContent: sidebarCollapsed ? 'center' : 'space-between' }}>
        {!sidebarCollapsed && (
          <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 'bold' }}>
            Onboard360
          </Typography>
        )}
        <IconButton 
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          sx={{ color: '#B8860B' }}
        >
          {sidebarCollapsed ? <ChevronRight /> : <ChevronLeft />}
        </IconButton>
      </Toolbar>
      <List sx={{ pt: 1 }}>
        {filteredMenuItems.map((item) => (
          <React.Fragment key={item.text}>
            <ListItem disablePadding>
              <ListItemButton 
                onClick={item.submenu ? () => handleSubmenuClick(item) : () => handleMenuClick(item.path!)}
                sx={{
                  minHeight: { xs: 56, sm: 48 },
                  justifyContent: sidebarCollapsed ? 'center' : 'initial',
                  px: 2.5,
                  '&:hover': { bgcolor: 'rgba(255, 222, 33, 0.1)' },
                  '&:active': { bgcolor: 'rgba(255, 222, 33, 0.2)' }
                }}
              >
                <ListItemIcon sx={{ 
                  minWidth: 0, 
                  mr: sidebarCollapsed ? 'auto' : 3, 
                  justifyContent: 'center',
                  color: '#B8860B'
                }}>
                  {item.icon}
                </ListItemIcon>
                {!sidebarCollapsed && (
                  <>
                    <ListItemText primary={item.text} />
                    {item.submenu && (
                      (item.text === 'Onboarding' ? onboardingOpen : organizationOpen) ? <ExpandLess /> : <ExpandMore />
                    )}
                  </>
                )}
              </ListItemButton>
            </ListItem>
            {item.submenu && !sidebarCollapsed && (
              <Collapse in={item.text === 'Onboarding' ? onboardingOpen : organizationOpen} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {item.submenu.map((subItem) => (
                    <ListItemButton
                      key={subItem.text}
                      sx={{ 
                        pl: 4, 
                        minHeight: { xs: 48, sm: 40 },
                        '&:hover': { bgcolor: 'rgba(255, 222, 33, 0.1)' },
                        '&:active': { bgcolor: 'rgba(255, 222, 33, 0.2)' }
                      }}
                      onClick={() => handleMenuClick(subItem.path)}
                    >
                      <ListItemText primary={subItem.text} sx={{ color: '#666' }} />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>
            )}
          </React.Fragment>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { xs: '100%', sm: `calc(100% - ${sidebarCollapsed ? collapsedDrawerWidth : drawerWidth}px)` },
          ml: { xs: 0, sm: `${sidebarCollapsed ? collapsedDrawerWidth : drawerWidth}px` },
          bgcolor: '#FFFACD',
          color: '#333',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          transition: 'width 0.3s, margin-left 0.3s'
        }}
      >
        <Toolbar sx={{ px: { xs: 1, sm: 3 } }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ 
              mr: { xs: 1, sm: 2 }, 
              display: { sm: 'none' },
              color: '#B8860B',
              '&:hover': { bgcolor: 'rgba(184, 134, 11, 0.1)' }
            }}
          >
            <MenuIcon sx={{ fontSize: '1.5rem' }} />
          </IconButton>
          
          <Typography 
            variant="h6" 
            sx={{ 
              flexGrow: 1, 
              fontWeight: 'bold', 
              color: '#B8860B',
              fontSize: { xs: '0.9rem', sm: '1.1rem', md: '1.25rem' },
              display: { xs: 'none', sm: 'block' }
            }}
          >
            Employee Management Dashboard
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              flexGrow: 1, 
              fontWeight: 'bold', 
              color: '#B8860B',
              fontSize: '0.9rem',
              display: { xs: 'block', sm: 'none' }
            }}
          >
            EMP Dashboard
          </Typography>
          
          <IconButton color="inherit" onClick={handleNotificationClick}>
            <Badge badgeContent={typeof unreadCount === 'number' ? unreadCount : 0} color="error">
              <Notifications />
            </Badge>
          </IconButton>
          
          <IconButton
            size="large"
            edge="end"
            aria-label="account of current user"
            aria-haspopup="true"
            onClick={handleProfileMenuOpen}
            color="inherit"
            sx={{ p: 0.5 }}
          >
            {profilePicture ? (
              <Avatar 
                src={profilePicture} 
                sx={{ 
                  width: 32, 
                  height: 32,
                  border: '2px solid #B8860B'
                }} 
              />
            ) : (
              <Avatar 
                sx={{ 
                  width: 32, 
                  height: 32, 
                  bgcolor: '#B8860B',
                  color: 'white'
                }}
              >
                {user?.username?.charAt(0)?.toUpperCase() || 'U'}
              </Avatar>
            )}
          </IconButton>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { sm: sidebarCollapsed ? collapsedDrawerWidth : drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
              bgcolor: '#FFFACD',
              borderRight: '2px solid #FFDE21'
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: sidebarCollapsed ? collapsedDrawerWidth : drawerWidth,
              transition: 'width 0.3s ease',
              overflowX: 'hidden'
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 1, sm: 2, md: 3 },
          width: { xs: '100%', sm: `calc(100% - ${sidebarCollapsed ? collapsedDrawerWidth : drawerWidth}px)` },
          transition: 'width 0.3s ease',
          bgcolor: 'white',
          minHeight: '100vh',
          overflow: 'auto'
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
      >
        <MenuItem onClick={() => { navigate('/app/profile'); handleProfileMenuClose(); }}>Profile</MenuItem>
        <MenuItem onClick={handleLogout}>Logout</MenuItem>
      </Menu>

      <NotificationPanel
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={handleNotificationClose}
      />
    </Box>
  );
};

export default Layout;