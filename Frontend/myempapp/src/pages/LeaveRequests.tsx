import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Grid,
  Tabs,
  Tab,
} from '@mui/material';
import { Add, CheckCircle, Cancel, CalendarToday } from '@mui/icons-material';
import { Edit, Delete } from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../hooks';
import {
  fetchLeaveRequests,
  createLeaveRequest,
  updateLeaveStatus,
  updateLeaveRequest,
  deleteLeaveRequest,
  clearError,
} from '../store/slices/leaveSlice';
import { toast } from 'react-toastify';
import { useFormValidation, validators } from '../utils/validation';

const LeaveRequests: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { requests, loading, error } = useAppSelector((state) => state.leave);
  
  const [tabValue, setTabValue] = useState(0);
  const [open, setOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<any>(null);
  const initialFormData = {
    startDate: '',
    endDate: '',
    leaveType: '',
  };

  const validationRules = {
    startDate: (value: string) => {
      if (!value) return 'Start date is required';
      const date = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) return 'Leave start date cannot be in the past';
      return '';
    },
    endDate: (value: string, formData: any) => {
      if (!value) return 'End date is required';
      const date = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) return 'Leave end date cannot be in the past';
      if (formData?.startDate && new Date(value) < new Date(formData.startDate)) {
        return 'End date must be after start date';
      }
      return '';
    },
    leaveType: validators.select,
  };

  const {
    values: formData,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    resetForm,
    setValues
  } = useFormValidation(initialFormData, validationRules);

  useEffect(() => {
    dispatch(fetchLeaveRequests());
  }, [dispatch]);

  useEffect(() => {
    console.log('Leave requests updated:', requests);
    console.log('User:', user);
    if (requests.length > 0) {
      const filteredRequests = requests.filter(r => r.employeeId === user?.employeeId);
      const managerApproved = requests.filter(r => r.status === 'ManagerApproved' && r.employeeId !== user?.employeeId);
      console.log('My requests:', filteredRequests);
      console.log('Manager approved requests for HR:', managerApproved);
      filteredRequests.forEach(req => {
        console.log(`Request ${req.leaveRequestId}: approverId=${req.approverId}, approverName=${req.approverName}`);
      });
    }
  }, [requests, user]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleSubmit = async () => {
    if (!validateAll()) {
      toast.error('Please fix all validation errors');
      return;
    }

    try {
      console.log('Current user:', user);
      console.log('User role:', user?.role);
      console.log('Token exists:', !!localStorage.getItem('token'));
      
      const formDataToSend = new FormData();
      formDataToSend.append('StartDate', formData.startDate);
      formDataToSend.append('EndDate', formData.endDate);
      formDataToSend.append('LeaveType', formData.leaveType);

      if (editingRequest) {
        await dispatch(updateLeaveRequest({ id: editingRequest.leaveRequestId, data: formDataToSend })).unwrap();
        toast.success('Leave request updated successfully!');
      } else {
        await dispatch(createLeaveRequest(formDataToSend)).unwrap();
        toast.success('Leave request submitted successfully!');
      }
      
      setOpen(false);
      resetFormData();
      dispatch(fetchLeaveRequests());
    } catch (error: any) {

      const errorMessage = error?.message || error || 'Failed to submit leave request';
      toast.error(editingRequest ? 'Failed to update leave request' : errorMessage);
    }
  };

  const resetFormData = () => {
    resetForm();
    setEditingRequest(null);
  };



  const handleEdit = (request: any) => {
    setValues({
      startDate: request.startDate.split('T')[0],
      endDate: request.endDate.split('T')[0],
      leaveType: request.leaveType,
    });
    setEditingRequest(request);
    setOpen(true);
  };

  const handleDelete = async (requestId: number) => {
    if (window.confirm('Are you sure you want to delete this leave request?')) {
      try {
        await dispatch(deleteLeaveRequest(requestId)).unwrap();
        toast.success('Leave request deleted successfully!');
        dispatch(fetchLeaveRequests());
      } catch (error) {
        toast.error('Failed to delete leave request');
      }
    }
  };

  const handleStatusUpdate = async (requestId: number, status: string) => {
    try {
      const formData = new FormData();
      formData.append('Status', status);
      
      await dispatch(updateLeaveStatus({ id: requestId, data: formData })).unwrap();
      toast.success(`Leave request ${status.toLowerCase()} successfully!`);
      dispatch(fetchLeaveRequests());
    } catch (error) {
      toast.error(`Failed to ${status.toLowerCase()} leave request`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'success';
      case 'ManagerApproved': return 'info';
      case 'Rejected': return 'error';
      case 'Pending': return 'warning';
      default: return 'default';
    }
  };

  const getLeaveTypeColor = (leaveType: string) => {
    switch (leaveType) {
      case 'Annual': return 'primary';
      case 'Sick': return 'error';
      case 'Maternity': return 'secondary';
      case 'Paternity': return 'info';
      case 'Unpaid': return 'default';
      default: return 'default';
    }
  };

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const TabPanel = ({ children, value, index }: { children: React.ReactNode, value: number, index: number }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );

  const myRequests = requests.filter(r => r.employeeId === user?.employeeId);
  const pendingRequests = requests.filter(r => r.status === 'Pending' && r.employeeId !== user?.employeeId);
  const managerApprovedRequests = requests.filter(r => {
    const isManagerApproved = r.status === 'ManagerApproved';
    const isNotMyRequest = r.employeeId !== user?.employeeId;
    return isManagerApproved && isNotMyRequest;
  });
  
  // Debug logging for HR
  console.log('All requests:', requests.length);
  console.log('Manager approved requests:', managerApprovedRequests.length);
  console.log('Current user:', user);
  const canApprove = user?.role === 'Manager' || user?.role === 'Admin';
  const canFinalApprove = user?.role === 'HR'; // Only HR needs final approval tab

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FFDE21 0%, #FFF8DC 100%)',
      p: 3
    }}>
      <Typography variant="h4" sx={{ mb: 3, color: 'black', fontWeight: 'bold', textAlign: 'center' }}>🏖️ Leave Management System</Typography>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="My Requests" />
          {canApprove && <Tab label="Pending Approvals" />}
          {canFinalApprove && <Tab label={`HR Final Approval (${managerApprovedRequests.length})`} />}
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">My Leave Requests</Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpen(true)}
            sx={{
              backgroundColor: 'black',
              color: '#FFDE21',
              borderRadius: '10px',
              px: 3,
              py: 1.5,
              fontWeight: 'bold',
              '&:hover': { backgroundColor: '#333' }
            }}
          >
            Request Leave
          </Button>
        </Box>

        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Total Requests</Typography>
                <Typography variant="h3" color="primary">{myRequests.length}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Pending</Typography>
                <Typography variant="h3" color="warning.main">
                  {myRequests.filter(r => r.status === 'Pending').length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Approved</Typography>
                <Typography variant="h3" color="success.main">
                  {myRequests.filter(r => r.status === 'Approved' || r.status === 'ManagerApproved').length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Total Days</Typography>
                <Typography variant="h3" color="primary">
                  {myRequests.reduce((sum, r) => sum + calculateDays(r.startDate, r.endDate), 0)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <TableContainer component={Paper} sx={{
          borderRadius: '15px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          overflow: 'hidden'
        }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#FFDE21' }}>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Leave Type</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Start Date</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>End Date</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Days</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Approver</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {myRequests.map((request, index) => (
                <TableRow key={request.leaveRequestId} sx={{
                  backgroundColor: index % 2 === 0 ? 'white' : 'rgba(255, 222, 33, 0.05)',
                  '&:hover': { backgroundColor: 'rgba(255, 222, 33, 0.1)' },
                  transition: 'background-color 0.2s ease'
                }}>
                  <TableCell>
                    <Chip
                      label={request.leaveType}
                      color={getLeaveTypeColor(request.leaveType) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{new Date(request.startDate).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(request.endDate).toLocaleDateString()}</TableCell>
                  <TableCell>{calculateDays(request.startDate, request.endDate)}</TableCell>
                  <TableCell>
                    <Chip
                      label={request.status}
                      color={getStatusColor(request.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {request.approverName ? request.approverName : 
                     request.approverId ? 'Loading...' : 'No Approver Assigned'}
                  </TableCell>
                  <TableCell>
                    {request.status === 'Pending' && (
                      <>
                        <Button
                          size="small"
                          startIcon={<Edit />}
                          onClick={() => handleEdit(request)}
                          sx={{ mr: 1 }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          startIcon={<Delete />}
                          onClick={() => handleDelete(request.leaveRequestId)}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      {canApprove && (
        <TabPanel value={tabValue} index={1}>
          <Typography variant="h5" sx={{ mb: 3 }}>Pending Approvals ({pendingRequests.length})</Typography>
          {pendingRequests.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="textSecondary">
                No pending leave requests found.
              </Typography>
            </Box>
          ) : (
            <TableContainer component={Paper} sx={{
              borderRadius: '15px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#FFDE21' }}>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Employee</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Leave Type</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Start Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>End Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Days</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingRequests.map((request, index) => (
                    <TableRow key={request.leaveRequestId} sx={{
                      backgroundColor: index % 2 === 0 ? 'white' : 'rgba(255, 222, 33, 0.05)',
                      '&:hover': { backgroundColor: 'rgba(255, 222, 33, 0.1)' },
                      transition: 'background-color 0.2s ease'
                    }}>
                      <TableCell>{request.employeeName}</TableCell>
                      <TableCell>
                        <Chip
                          label={request.leaveType}
                          color={getLeaveTypeColor(request.leaveType) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{new Date(request.startDate).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(request.endDate).toLocaleDateString()}</TableCell>
                      <TableCell>{calculateDays(request.startDate, request.endDate)}</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckCircle />}
                          onClick={() => handleStatusUpdate(request.leaveRequestId, 'Approved')}
                          sx={{ mr: 1 }}
                        >
                          {user?.role === 'Admin' ? 'Override Approve' : 'Approve'}
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          color="error"
                          startIcon={<Cancel />}
                          onClick={() => handleStatusUpdate(request.leaveRequestId, 'Rejected')}
                        >
                          {user?.role === 'Admin' ? 'Override Reject' : 'Reject'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>
      )}

      {canFinalApprove && (
        <TabPanel value={tabValue} index={canApprove ? 2 : 1}>
          <Typography variant="h5" sx={{ mb: 3 }}>HR Final Approval ({managerApprovedRequests.length})</Typography>
          {managerApprovedRequests.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="textSecondary">
                No requests pending HR approval.
              </Typography>
            </Box>
          ) : (
            <TableContainer component={Paper} sx={{
              borderRadius: '15px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#FFDE21' }}>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Employee</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Leave Type</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Start Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>End Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Days</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {managerApprovedRequests.map((request, index) => (
                    <TableRow key={request.leaveRequestId} sx={{
                      backgroundColor: index % 2 === 0 ? 'white' : 'rgba(255, 222, 33, 0.05)',
                      '&:hover': { backgroundColor: 'rgba(255, 222, 33, 0.1)' },
                      transition: 'background-color 0.2s ease'
                    }}>
                      <TableCell>{request.employeeName}</TableCell>
                      <TableCell>
                        <Chip
                          label={request.leaveType}
                          color={getLeaveTypeColor(request.leaveType) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{new Date(request.startDate).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(request.endDate).toLocaleDateString()}</TableCell>
                      <TableCell>{calculateDays(request.startDate, request.endDate)}</TableCell>
                      <TableCell>
                        <Chip
                          label="Manager Approved"
                          color="info"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckCircle />}
                          onClick={() => handleStatusUpdate(request.leaveRequestId, 'Approved')}
                          sx={{ mr: 1 }}
                        >
                          Final Approve
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          color="error"
                          startIcon={<Cancel />}
                          onClick={() => handleStatusUpdate(request.leaveRequestId, 'Rejected')}
                        >
                          Reject
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingRequest ? 'Edit Leave Request' : 'Request Leave'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth error={touched.leaveType && !!errors.leaveType}>
                <InputLabel>Leave Type</InputLabel>
                <Select
                  value={formData.leaveType}
                  onChange={(e) => handleChange('leaveType', e.target.value)}
                  onBlur={() => handleBlur('leaveType')}
                  label="Leave Type"
                >
                  <MenuItem value="Annual">Annual Leave</MenuItem>
                  <MenuItem value="Sick">Sick Leave</MenuItem>
                  <MenuItem value="Maternity">Maternity Leave</MenuItem>
                  <MenuItem value="Paternity">Paternity Leave</MenuItem>
                  <MenuItem value="Unpaid">Unpaid Leave</MenuItem>
                </Select>
                {touched.leaveType && errors.leaveType && (
                  <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                    {errors.leaveType}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Start Date"
                InputLabelProps={{ shrink: true }}
                value={formData.startDate}
                onChange={(e) => handleChange('startDate', e.target.value)}
                onBlur={() => handleBlur('startDate')}
                error={touched.startDate && !!errors.startDate}
                helperText={touched.startDate && errors.startDate}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="End Date"
                InputLabelProps={{ shrink: true }}
                value={formData.endDate}
                onChange={(e) => handleChange('endDate', e.target.value)}
                onBlur={() => handleBlur('endDate')}
                error={touched.endDate && !!errors.endDate}
                helperText={touched.endDate && errors.endDate}
                required
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained" 
            disabled={loading}
          >
            {editingRequest ? 'Update Request' : 'Submit Request'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeaveRequests;