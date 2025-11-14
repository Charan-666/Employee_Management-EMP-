import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Tabs,
  Tab,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import {
  ExitToApp,
  Assignment,
  AccountBalance,
  Person,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../hooks';
import {
  submitResignation,
  fetchResignationRequests,
  processResignation,
  initiateOffboarding,
  calculateFinalSettlement,
  fetchOffboardingRequests,
  fetchMyOffboardingStatus,
  fetchMyResignationRequests,
  clearError,
  clearMessage,
} from '../store/slices/offboardingSlice';
import { fetchEmployees } from '../store/slices/employeeSlice';
import { toast } from 'react-toastify';

const Offboarding: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { resignationRequests, myResignationRequests, offboardingRequests, myStatus, finalSettlement, loading, error, message } = useAppSelector((state) => state.offboarding);
  const { employees } = useAppSelector((state) => state.employee);
  
  const [tabValue, setTabValue] = useState(0);
  const [resignationDialog, setResignationDialog] = useState(false);
  const [processDialog, setProcessDialog] = useState(false);
  const [offboardingDialog, setOffboardingDialog] = useState(false);
  const [settlementDialog, setSettlementDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  
  const [resignationForm, setResignationForm] = useState({
    lastWorkingDay: '',
    reason: '',
    notes: ''
  });
  
  const [processForm, setProcessForm] = useState({
    status: '',
    notes: ''
  });
  
  const [offboardingForm, setOffboardingForm] = useState({
    employeeId: '',
    offboardingType: '',
    lastWorkingDay: '',
    reason: '',
    notes: '',
    calculateFinalSettlement: true
  });

  const isHRAdmin = user?.role === 'HR' || user?.role === 'Admin';

  useEffect(() => {
    if (isHRAdmin) {
      dispatch(fetchResignationRequests());
      dispatch(fetchOffboardingRequests());
      dispatch(fetchEmployees());
    }
    dispatch(fetchMyOffboardingStatus());
    dispatch(fetchMyResignationRequests());
  }, [dispatch, isHRAdmin]);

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

  const handleSubmitResignation = async () => {
    if (!resignationForm.lastWorkingDay || !resignationForm.reason) {
      toast.error('Please fill in all required fields');
      return;
    }
    await dispatch(submitResignation(resignationForm));
    setResignationDialog(false);
    setResignationForm({ lastWorkingDay: '', reason: '', notes: '' });
    dispatch(fetchMyResignationRequests());
  };

  const handleProcessResignation = async () => {
    if (selectedRequest) {
      await dispatch(processResignation({
        id: selectedRequest.resignationRequestId,
        status: processForm.status,
        notes: processForm.notes
      }));
      setProcessDialog(false);
      setProcessForm({ status: '', notes: '' });
      dispatch(fetchResignationRequests());
    }
  };

  const handleInitiateOffboarding = async () => {
    if (!offboardingForm.employeeId || !offboardingForm.offboardingType || !offboardingForm.lastWorkingDay || !offboardingForm.reason) {
      toast.error('Please fill in all required fields');
      return;
    }
    await dispatch(initiateOffboarding({
      employeeId: parseInt(offboardingForm.employeeId),
      offboardingType: offboardingForm.offboardingType,
      lastWorkingDay: offboardingForm.lastWorkingDay,
      reason: offboardingForm.reason,
      notes: offboardingForm.notes,
      calculateFinalSettlement: offboardingForm.calculateFinalSettlement
    }));
    setOffboardingDialog(false);
    setOffboardingForm({ employeeId: '', offboardingType: '', lastWorkingDay: '', reason: '', notes: '', calculateFinalSettlement: true });
    dispatch(fetchOffboardingRequests());
  };

  const handleCalculateSettlement = async (employeeId: number, lastWorkingDay: string) => {
    await dispatch(calculateFinalSettlement({ employeeId, lastWorkingDay }));
    setSettlementDialog(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'warning';
      case 'Approved': return 'success';
      case 'Rejected': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <ExitToApp color="primary" />
        Offboarding Management
      </Typography>

      <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
        <Tab label="My Status" />
        {isHRAdmin && <Tab label="Resignation Requests" />}
        {isHRAdmin && <Tab label="Offboarding Requests" />}
      </Tabs>

      {/* My Status Tab */}
      {tabValue === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Submit Resignation
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                  Submit your resignation request to HR for processing
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Assignment />}
                  onClick={() => setResignationDialog(true)}
                  disabled={myStatus?.status === 'Resigned' || myStatus?.status === 'Terminated'}
                >
                  Submit Resignation
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  My Resignation Requests
                </Typography>
                {myResignationRequests.length > 0 ? (
                  <TableContainer component={Paper}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ background: 'linear-gradient(135deg, #FFDE21 0%, #FFE55C 100%)' }}>
                          <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Requested Date</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Last Working Day</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Reason</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Processed By</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Processing Notes</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {myResignationRequests.map((request, index) => (
                          <TableRow 
                            key={request.resignationRequestId}
                            sx={{ 
                              backgroundColor: index % 2 === 0 ? '#FFFEF7' : '#FFF9E6',
                              '&:hover': { backgroundColor: '#FFF3CD' }
                            }}
                          >
                            <TableCell>{new Date(request.requestedDate).toLocaleDateString()}</TableCell>
                            <TableCell>{new Date(request.lastWorkingDay).toLocaleDateString()}</TableCell>
                            <TableCell>{request.reason}</TableCell>
                            <TableCell>
                              <Chip label={request.status} color={getStatusColor(request.status)} size="small" />
                            </TableCell>
                            <TableCell>{request.processedByName || '-'}</TableCell>
                            <TableCell>{request.processingNotes || '-'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Typography variant="body2" color="textSecondary">
                    No resignation requests found
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {myStatus && (
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    My Offboarding Status
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      <strong>Status:</strong> <Chip label={myStatus.status} color={getStatusColor(myStatus.status)} size="small" />
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      <strong>Last Working Day:</strong> {new Date(myStatus.lastWorkingDay).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      <strong>Reason:</strong> {myStatus.reason}
                    </Typography>
                    {myStatus.finalSettlement && (
                      <Button
                        variant="outlined"
                        startIcon={<AccountBalance />}
                        sx={{ mt: 2 }}
                        onClick={() => setSettlementDialog(true)}
                      >
                        View Final Settlement
                      </Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}

      {/* Resignation Requests Tab */}
      {tabValue === 1 && isHRAdmin && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Pending Resignation Requests
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: 'linear-gradient(135deg, #FFDE21 0%, #FFE55C 100%)' }}>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Employee</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Requested Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Last Working Day</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Reason</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {resignationRequests.map((request, index) => (
                    <TableRow 
                      key={request.resignationRequestId}
                      sx={{ 
                        backgroundColor: index % 2 === 0 ? '#FFFEF7' : '#FFF9E6',
                        '&:hover': { backgroundColor: '#FFF3CD' }
                      }}
                    >
                      <TableCell>{request.employeeName}</TableCell>
                      <TableCell>{new Date(request.requestedDate).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(request.lastWorkingDay).toLocaleDateString()}</TableCell>
                      <TableCell>{request.reason}</TableCell>
                      <TableCell>
                        <Chip label={request.status} color={getStatusColor(request.status)} size="small" />
                      </TableCell>
                      <TableCell>
                        {request.status === 'Pending' && (
                          <Button
                            size="small"
                            onClick={() => {
                              setSelectedRequest(request);
                              setProcessDialog(true);
                            }}
                          >
                            Process
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Offboarding Requests Tab */}
      {tabValue === 2 && isHRAdmin && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Offboarding Requests
              </Typography>
              <Button
                variant="contained"
                startIcon={<Person />}
                onClick={() => setOffboardingDialog(true)}
              >
                Initiate Offboarding
              </Button>
            </Box>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: 'linear-gradient(135deg, #FFDE21 0%, #FFE55C 100%)' }}>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Employee</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Last Working Day</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Processed Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: '#333' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {offboardingRequests.map((request, index) => (
                    <TableRow 
                      key={request.employeeId}
                      sx={{ 
                        backgroundColor: index % 2 === 0 ? '#FFFEF7' : '#FFF9E6',
                        '&:hover': { backgroundColor: '#FFF3CD' }
                      }}
                    >
                      <TableCell>{request.employeeName}</TableCell>
                      <TableCell>
                        <Chip label={request.status} color={getStatusColor(request.status)} size="small" />
                      </TableCell>
                      <TableCell>{new Date(request.lastWorkingDay).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(request.processedDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          startIcon={<AccountBalance />}
                          onClick={() => handleCalculateSettlement(request.employeeId, request.lastWorkingDay)}
                        >
                          Settlement
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Resignation Dialog */}
      <Dialog open={resignationDialog} onClose={() => setResignationDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Submit Resignation</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            type="date"
            label="Last Working Day"
            value={resignationForm.lastWorkingDay}
            onChange={(e) => setResignationForm({ ...resignationForm, lastWorkingDay: e.target.value })}
            sx={{ mt: 2 }}
            InputLabelProps={{ shrink: true }}
            required
          />
          <TextField
            fullWidth
            label="Reason"
            value={resignationForm.reason}
            onChange={(e) => setResignationForm({ ...resignationForm, reason: e.target.value })}
            sx={{ mt: 2 }}
            multiline
            rows={3}
            required
          />
          <TextField
            fullWidth
            label="Additional Notes"
            value={resignationForm.notes}
            onChange={(e) => setResignationForm({ ...resignationForm, notes: e.target.value })}
            sx={{ mt: 2 }}
            multiline
            rows={3}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResignationDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmitResignation} variant="contained" disabled={loading}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      {/* Process Resignation Dialog */}
      <Dialog open={processDialog} onClose={() => setProcessDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Process Resignation Request</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={processForm.status}
              onChange={(e) => setProcessForm({ ...processForm, status: e.target.value })}
            >
              <MenuItem value="Approved">Approve</MenuItem>
              <MenuItem value="Rejected">Reject</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Processing Notes"
            value={processForm.notes}
            onChange={(e) => setProcessForm({ ...processForm, notes: e.target.value })}
            sx={{ mt: 2 }}
            multiline
            rows={3}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProcessDialog(false)}>Cancel</Button>
          <Button onClick={handleProcessResignation} variant="contained" disabled={loading}>
            Process
          </Button>
        </DialogActions>
      </Dialog>

      {/* Initiate Offboarding Dialog */}
      <Dialog open={offboardingDialog} onClose={() => setOffboardingDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Initiate Offboarding</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Employee</InputLabel>
            <Select
              value={offboardingForm.employeeId}
              onChange={(e) => setOffboardingForm({ ...offboardingForm, employeeId: e.target.value })}
            >
              {employees.map((emp) => (
                <MenuItem key={emp.employeeId} value={emp.employeeId}>
                  {emp.firstName} {emp.lastName} (ID: {emp.employeeId})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Offboarding Type</InputLabel>
            <Select
              value={offboardingForm.offboardingType}
              onChange={(e) => setOffboardingForm({ ...offboardingForm, offboardingType: e.target.value })}
            >
              <MenuItem value="Resigned">Resigned</MenuItem>
              <MenuItem value="Terminated">Terminated</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            type="date"
            label="Last Working Day"
            value={offboardingForm.lastWorkingDay}
            onChange={(e) => setOffboardingForm({ ...offboardingForm, lastWorkingDay: e.target.value })}
            sx={{ mt: 2 }}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            fullWidth
            label="Reason"
            value={offboardingForm.reason}
            onChange={(e) => setOffboardingForm({ ...offboardingForm, reason: e.target.value })}
            sx={{ mt: 2 }}
            multiline
            rows={3}
          />
          <TextField
            fullWidth
            label="Notes"
            value={offboardingForm.notes}
            onChange={(e) => setOffboardingForm({ ...offboardingForm, notes: e.target.value })}
            sx={{ mt: 2 }}
            multiline
            rows={3}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={offboardingForm.calculateFinalSettlement}
                onChange={(e) => setOffboardingForm({ ...offboardingForm, calculateFinalSettlement: e.target.checked })}
              />
            }
            label="Calculate Final Settlement"
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOffboardingDialog(false)}>Cancel</Button>
          <Button onClick={handleInitiateOffboarding} variant="contained" disabled={loading}>
            Initiate
          </Button>
        </DialogActions>
      </Dialog>

      {/* Final Settlement Dialog */}
      <Dialog open={settlementDialog} onClose={() => setSettlementDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Final Settlement Details</DialogTitle>
        <DialogContent>
          {finalSettlement && (
            <TableContainer component={Paper}>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell><strong>Pending Salary</strong></TableCell>
                    <TableCell align="right">₹{finalSettlement.pendingSalary.toLocaleString()}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Leave Encashment ({finalSettlement.unusedLeaveDays} days)</strong></TableCell>
                    <TableCell align="right">₹{finalSettlement.unusedLeaveEncashment.toLocaleString()}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Pending Reimbursements</strong></TableCell>
                    <TableCell align="right">₹{finalSettlement.pendingExpenseReimbursements.toLocaleString()}</TableCell>
                  </TableRow>
                  {finalSettlement.noticePeriodDeduction > 0 && (
                    <TableRow>
                      <TableCell><strong>Notice Period Deduction</strong></TableCell>
                      <TableCell align="right" sx={{ color: 'red' }}>-₹{finalSettlement.noticePeriodDeduction.toLocaleString()}</TableCell>
                    </TableRow>
                  )}
                  <TableRow>
                    <TableCell><strong>Gross Settlement</strong></TableCell>
                    <TableCell align="right">₹{finalSettlement.grossFinalSettlement.toLocaleString()}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Tax Deduction</strong></TableCell>
                    <TableCell align="right" sx={{ color: 'red' }}>-₹{finalSettlement.taxDeduction.toLocaleString()}</TableCell>
                  </TableRow>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell><strong>Net Final Settlement</strong></TableCell>
                    <TableCell align="right" sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'green' }}>
                      ₹{finalSettlement.netFinalSettlement.toLocaleString()}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettlementDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Offboarding;