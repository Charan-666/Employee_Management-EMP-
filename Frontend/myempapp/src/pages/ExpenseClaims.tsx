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
import { Add, Receipt, CheckCircle, Cancel, Visibility, Download } from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../hooks';
import {
  fetchMyClaims,
  fetchPendingApprovals,
  fetchPendingPayments,
  createMedicalClaim,
  createTravelClaim,
  createEducationClaim,
  createMiscellaneousClaim,
  approveClaim,
  updatePaymentStatus,
  clearError,
  removePendingClaim,
  updateClaimStatus,
  viewClaimDocument,
  downloadClaimDocument,
} from '../store/slices/expenseSlice';
import { toast } from 'react-toastify';
import { useFormValidation, validators } from '../utils/validation';

const ExpenseClaims: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { myClaims, pendingApprovals, pendingPayments, loading, error } = useAppSelector((state) => state.expense);
  
  const [tabValue, setTabValue] = useState(0);
  const [open, setOpen] = useState(false);
  const [claimType, setClaimType] = useState('');
  const initialFormData = {
    amount: '',
    dateOfExpense: '',
    claimDocument: null as File | null,
    // Medical fields
    patientName: '',
    hospitalName: '',
    treatmentType: '',
    // Travel fields
    fromLocation: '',
    toLocation: '',
    travelPurpose: '',
    transportMode: '',
    // Education fields
    courseName: '',
    instituteName: '',
    courseStartDate: '',
    courseEndDate: '',
    // Miscellaneous fields
    expenseDescription: '',
    justification: '',
  };

  const getValidationRules = () => {
    const baseRules = {
      amount: validators.amount,
      dateOfExpense: validators.pastDate,
      claimDocument: (value: File | null) => !value ? 'Please upload a document' : '',
    };

    const typeSpecificRules: any = {};
    
    if (claimType === 'Medical') {
      typeSpecificRules.patientName = validators.name;
      typeSpecificRules.hospitalName = validators.required;
      typeSpecificRules.treatmentType = validators.required;
    } else if (claimType === 'Travel') {
      typeSpecificRules.fromLocation = validators.required;
      typeSpecificRules.toLocation = validators.required;
      typeSpecificRules.travelPurpose = validators.required;
      typeSpecificRules.transportMode = validators.required;
    } else if (claimType === 'Education') {
      typeSpecificRules.courseName = validators.required;
      typeSpecificRules.instituteName = validators.required;
      typeSpecificRules.courseStartDate = validators.date;
      typeSpecificRules.courseEndDate = validators.date;
    } else if (claimType === 'Miscellaneous') {
      typeSpecificRules.expenseDescription = validators.required;
      typeSpecificRules.justification = validators.required;
    }

    return { ...baseRules, ...typeSpecificRules };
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
  } = useFormValidation(initialFormData, getValidationRules());

  useEffect(() => {
    dispatch(fetchMyClaims());
    if (user?.role === 'Manager' || user?.role === 'Admin') {
      dispatch(fetchPendingApprovals());
    }
    if (user?.role === 'HR' || user?.role === 'Admin') {
      dispatch(fetchPendingPayments());
    }
  }, [dispatch, user?.role]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleSubmit = async () => {
    if (!claimType) {
      toast.error('Please select a claim type');
      return;
    }

    if (!validateAll()) {
      toast.error('Please fix all validation errors');
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('Amount', formData.amount);
      formDataToSend.append('DateOfExpense', formData.dateOfExpense);
      if (formData.claimDocument) {
        formDataToSend.append('ClaimDocument', formData.claimDocument);
      }

      switch (claimType) {
        case 'Medical':
          formDataToSend.append('PatientName', formData.patientName);
          formDataToSend.append('HospitalName', formData.hospitalName);
          formDataToSend.append('TreatmentType', formData.treatmentType);
          await dispatch(createMedicalClaim(formDataToSend)).unwrap();
          break;
        case 'Travel':
          formDataToSend.append('FromLocation', formData.fromLocation);
          formDataToSend.append('ToLocation', formData.toLocation);
          formDataToSend.append('TravelPurpose', formData.travelPurpose);
          formDataToSend.append('TransportMode', formData.transportMode);
          await dispatch(createTravelClaim(formDataToSend)).unwrap();
          break;
        case 'Education':
          formDataToSend.append('CourseName', formData.courseName);
          formDataToSend.append('InstituteName', formData.instituteName);
          formDataToSend.append('CourseStartDate', formData.courseStartDate);
          formDataToSend.append('CourseEndDate', formData.courseEndDate);
          await dispatch(createEducationClaim(formDataToSend)).unwrap();
          break;
        case 'Miscellaneous':
          formDataToSend.append('ExpenseDescription', formData.expenseDescription);
          formDataToSend.append('Justification', formData.justification);
          await dispatch(createMiscellaneousClaim(formDataToSend)).unwrap();
          break;
      }

      toast.success('Expense claim submitted successfully!');
      setOpen(false);
      resetFormData();
      dispatch(fetchMyClaims());
    } catch (error) {
      toast.error('Failed to submit expense claim');
    }
  };

  const resetFormData = () => {
    resetForm();
    setClaimType('');
  };

  const handleClaimTypeChange = (type: string) => {
    setClaimType(type);
    // Reset form when claim type changes
    resetForm();
  };

  const handleApprove = async (claimId: number, approved: boolean) => {
    try {
      const formData = new FormData();
      formData.append('Status', approved ? 'Approved' : 'Rejected');
      formData.append('ManagerNotes', approved ? 'Approved by Admin' : 'Rejected by Admin');
      
      const result = await dispatch(approveClaim({ id: claimId, data: formData })).unwrap();
      
      if (result) {
        toast.success(`Claim ${approved ? 'approved' : 'rejected'} successfully!`);
        
        setTimeout(() => {
          dispatch(fetchMyClaims());
          dispatch(fetchPendingApprovals());
          if (canManagePayments) {
            dispatch(fetchPendingPayments());
          }
        }, 500);
      } else {
        throw new Error('No response from backend');
      }
      
    } catch (error) {
      toast.error(`Failed to ${approved ? 'approve' : 'reject'} claim: ${error}`);
    }
  };

  const handlePaymentUpdate = async (claimId: number, paymentStatus: string) => {
    try {
      const formData = new FormData();
      formData.append('PaymentStatus', paymentStatus);
      
      await dispatch(updatePaymentStatus({ id: claimId, data: formData })).unwrap();
      toast.success(`Payment status updated to ${paymentStatus}!`);
      dispatch(fetchPendingPayments());
    } catch (error) {
      toast.error('Failed to update payment status');
    }
  };

  const handleViewDocument = async (claimId: number) => {
    try {
      console.log('Attempting to view document for claim:', claimId);
      await dispatch(viewClaimDocument(claimId)).unwrap();
      console.log('Document view successful');
    } catch (error) {

      toast.error('Failed to view document');
    }
  };

  const handleDownloadDocument = async (claimId: number) => {
    try {
      console.log('Attempting to download document for claim:', claimId);
      await dispatch(downloadClaimDocument(claimId)).unwrap();
      console.log('Document download successful');
      toast.success('Document downloaded successfully!');
    } catch (error) {

      toast.error('Failed to download document');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'success';
      case 'Rejected': return 'error';
      case 'Pending': return 'warning';
      default: return 'default';
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const TabPanel = ({ children, value, index }: { children: React.ReactNode, value: number, index: number }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );

  const canApprove = user?.role === 'Manager' || user?.role === 'Admin';
  const canManagePayments = user?.role === 'HR' || user?.role === 'Admin';

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FFDE21 0%, #FFF8DC 100%)',
      p: 3
    }}>
      <Typography variant="h4" sx={{ mb: 3, color: 'black', fontWeight: 'bold', textAlign: 'center' }}>💰 Expense Management System</Typography>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="My Claims" />
          {canApprove && <Tab label="Pending Approvals" />}
          {canManagePayments && <Tab label="Pending Payments" />}
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">My Expense Claims</Typography>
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
            Submit Claim
          </Button>
        </Box>

        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Total Claims</Typography>
                <Typography variant="h3" color="primary">{myClaims.length}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Pending</Typography>
                <Typography variant="h3" color="warning.main">
                  {myClaims.filter(c => c.status === 'Pending').length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Approved</Typography>
                <Typography variant="h3" color="success.main">
                  {myClaims.filter(c => c.status === 'Approved').length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Total Amount</Typography>
                <Typography variant="h3" color="primary">
                  ₹{myClaims.reduce((sum, c) => sum + c.amount, 0).toLocaleString()}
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
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Claim Type</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Amount</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Payment Status</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Submitted On</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Document</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {myClaims.map((claim, index) => (
                <TableRow key={claim.expenseClaimId} sx={{
                  backgroundColor: index % 2 === 0 ? 'white' : 'rgba(255, 222, 33, 0.05)',
                  '&:hover': { backgroundColor: 'rgba(255, 222, 33, 0.1)' },
                  transition: 'background-color 0.2s ease'
                }}>
                  <TableCell>{claim.claimType}</TableCell>
                  <TableCell>₹{claim.amount.toLocaleString()}</TableCell>
                  <TableCell>{new Date(claim.dateOfExpense).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip
                      label={claim.status}
                      color={getStatusColor(claim.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={claim.paymentStatus}
                      color={claim.paymentStatus === 'Paid' ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{new Date(claim.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      startIcon={<Visibility />}
                      onClick={() => handleViewDocument(claim.expenseClaimId)}
                      sx={{ mr: 1 }}
                    >
                      View
                    </Button>
                    <Button
                      size="small"
                      startIcon={<Download />}
                      onClick={() => handleDownloadDocument(claim.expenseClaimId)}
                    >
                      Download
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      {canApprove && (
        <TabPanel value={tabValue} index={1}>
          <Typography variant="h5" sx={{ mb: 3 }}>Pending Approvals ({pendingApprovals.length})</Typography>
          {pendingApprovals.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="textSecondary">
                No pending approvals found.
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
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Claim Type</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Amount</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Document</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingApprovals.map((claim, index) => (
                    <TableRow key={claim.expenseClaimId} sx={{
                      backgroundColor: index % 2 === 0 ? 'white' : 'rgba(255, 222, 33, 0.05)',
                      '&:hover': { backgroundColor: 'rgba(255, 222, 33, 0.1)' },
                      transition: 'background-color 0.2s ease'
                    }}>
                      <TableCell>{claim.employeeName}</TableCell>
                      <TableCell>{claim.claimType}</TableCell>
                      <TableCell>₹{claim.amount.toLocaleString()}</TableCell>
                      <TableCell>{new Date(claim.dateOfExpense).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          startIcon={<Visibility />}
                          onClick={() => handleViewDocument(claim.expenseClaimId)}
                          sx={{ mr: 1 }}
                        >
                          View
                        </Button>
                        <Button
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleDownloadDocument(claim.expenseClaimId)}
                        >
                          Download
                        </Button>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckCircle />}
                          onClick={() => handleApprove(claim.expenseClaimId, true)}
                          sx={{ mr: 1 }}
                        >
                          Approve
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          color="error"
                          startIcon={<Cancel />}
                          onClick={() => handleApprove(claim.expenseClaimId, false)}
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

      {canManagePayments && (
        <TabPanel value={tabValue} index={canApprove ? 2 : 1}>
          <Typography variant="h5" sx={{ mb: 3 }}>Pending Payments ({pendingPayments.length})</Typography>
          {pendingPayments.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="textSecondary">
                No pending payments found.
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
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Claim Type</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Amount</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Approved Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Payment Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Document</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingPayments.map((claim, index) => (
                    <TableRow key={claim.expenseClaimId} sx={{
                      backgroundColor: index % 2 === 0 ? 'white' : 'rgba(255, 222, 33, 0.05)',
                      '&:hover': { backgroundColor: 'rgba(255, 222, 33, 0.1)' },
                      transition: 'background-color 0.2s ease'
                    }}>
                      <TableCell>{claim.employeeName}</TableCell>
                      <TableCell>{claim.claimType}</TableCell>
                      <TableCell>₹{claim.amount.toLocaleString()}</TableCell>
                      <TableCell>{new Date(claim.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={claim.paymentStatus}
                          color={claim.paymentStatus === 'Paid' ? 'success' : 'warning'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          startIcon={<Visibility />}
                          onClick={() => handleViewDocument(claim.expenseClaimId)}
                          sx={{ mr: 1 }}
                        >
                          View
                        </Button>
                        <Button
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleDownloadDocument(claim.expenseClaimId)}
                        >
                          Download
                        </Button>
                      </TableCell>
                      <TableCell>
                        {claim.paymentStatus !== 'Paid' && (
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            onClick={() => handlePaymentUpdate(claim.expenseClaimId, 'Paid')}
                          >
                            Mark as Paid
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Submit Expense Claim</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Claim Type</InputLabel>
                <Select
                  value={claimType}
                  onChange={(e) => handleClaimTypeChange(e.target.value)}
                  required
                >
                  <MenuItem value="Medical">Medical</MenuItem>
                  <MenuItem value="Travel">Travel</MenuItem>
                  <MenuItem value="Education">Education</MenuItem>
                  <MenuItem value="Miscellaneous">Miscellaneous</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Amount (₹)"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                onBlur={() => handleBlur('amount')}
                error={touched.amount && !!errors.amount}
                helperText={touched.amount && errors.amount}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Date of Expense"
                InputLabelProps={{ shrink: true }}
                value={formData.dateOfExpense}
                onChange={(e) => handleChange('dateOfExpense', e.target.value)}
                onBlur={() => handleBlur('dateOfExpense')}
                error={touched.dateOfExpense && !!errors.dateOfExpense}
                helperText={touched.dateOfExpense && errors.dateOfExpense}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <Box>
                <Typography variant="body2" sx={{ mb: 1 }}>Upload Document (PDF, JPG, PNG) *</Typography>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleChange('claimDocument', e.target.files?.[0] || null)}
                  onBlur={() => handleBlur('claimDocument')}
                  style={{ width: '100%' }}
                />
                {touched.claimDocument && errors.claimDocument && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                    {errors.claimDocument}
                  </Typography>
                )}
              </Box>
            </Grid>

            {claimType === 'Medical' && (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Patient Name"
                    value={formData.patientName}
                    onChange={(e) => handleChange('patientName', e.target.value)}
                    onBlur={() => handleBlur('patientName')}
                    error={touched.patientName && !!errors.patientName}
                    helperText={touched.patientName && errors.patientName}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Hospital Name"
                    value={formData.hospitalName}
                    onChange={(e) => handleChange('hospitalName', e.target.value)}
                    onBlur={() => handleBlur('hospitalName')}
                    error={touched.hospitalName && !!errors.hospitalName}
                    helperText={touched.hospitalName && errors.hospitalName}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Treatment Type"
                    value={formData.treatmentType}
                    onChange={(e) => handleChange('treatmentType', e.target.value)}
                    onBlur={() => handleBlur('treatmentType')}
                    error={touched.treatmentType && !!errors.treatmentType}
                    helperText={touched.treatmentType && errors.treatmentType}
                    required
                  />
                </Grid>
              </>
            )}

            {claimType === 'Travel' && (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="From Location"
                    value={formData.fromLocation}
                    onChange={(e) => handleChange('fromLocation', e.target.value)}
                    onBlur={() => handleBlur('fromLocation')}
                    error={touched.fromLocation && !!errors.fromLocation}
                    helperText={touched.fromLocation && errors.fromLocation}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="To Location"
                    value={formData.toLocation}
                    onChange={(e) => handleChange('toLocation', e.target.value)}
                    onBlur={() => handleBlur('toLocation')}
                    error={touched.toLocation && !!errors.toLocation}
                    helperText={touched.toLocation && errors.toLocation}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Travel Purpose"
                    value={formData.travelPurpose}
                    onChange={(e) => handleChange('travelPurpose', e.target.value)}
                    onBlur={() => handleBlur('travelPurpose')}
                    error={touched.travelPurpose && !!errors.travelPurpose}
                    helperText={touched.travelPurpose && errors.travelPurpose}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Transport Mode"
                    value={formData.transportMode}
                    onChange={(e) => handleChange('transportMode', e.target.value)}
                    onBlur={() => handleBlur('transportMode')}
                    error={touched.transportMode && !!errors.transportMode}
                    helperText={touched.transportMode && errors.transportMode}
                    required
                  />
                </Grid>
              </>
            )}

            {claimType === 'Education' && (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Course Name"
                    value={formData.courseName}
                    onChange={(e) => handleChange('courseName', e.target.value)}
                    onBlur={() => handleBlur('courseName')}
                    error={touched.courseName && !!errors.courseName}
                    helperText={touched.courseName && errors.courseName}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Institute Name"
                    value={formData.instituteName}
                    onChange={(e) => handleChange('instituteName', e.target.value)}
                    onBlur={() => handleBlur('instituteName')}
                    error={touched.instituteName && !!errors.instituteName}
                    helperText={touched.instituteName && errors.instituteName}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Course Start Date"
                    InputLabelProps={{ shrink: true }}
                    value={formData.courseStartDate}
                    onChange={(e) => handleChange('courseStartDate', e.target.value)}
                    onBlur={() => handleBlur('courseStartDate')}
                    error={touched.courseStartDate && !!errors.courseStartDate}
                    helperText={touched.courseStartDate && errors.courseStartDate}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Course End Date"
                    InputLabelProps={{ shrink: true }}
                    value={formData.courseEndDate}
                    onChange={(e) => handleChange('courseEndDate', e.target.value)}
                    onBlur={() => handleBlur('courseEndDate')}
                    error={touched.courseEndDate && !!errors.courseEndDate}
                    helperText={touched.courseEndDate && errors.courseEndDate}
                    required
                  />
                </Grid>
              </>
            )}

            {claimType === 'Miscellaneous' && (
              <>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Expense Description"
                    value={formData.expenseDescription}
                    onChange={(e) => handleChange('expenseDescription', e.target.value)}
                    onBlur={() => handleBlur('expenseDescription')}
                    error={touched.expenseDescription && !!errors.expenseDescription}
                    helperText={touched.expenseDescription && errors.expenseDescription}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Justification"
                    value={formData.justification}
                    onChange={(e) => handleChange('justification', e.target.value)}
                    onBlur={() => handleBlur('justification')}
                    error={touched.justification && !!errors.justification}
                    helperText={touched.justification && errors.justification}
                    required
                  />
                </Grid>
              </>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={loading || !claimType}>
            Submit Claim
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ExpenseClaims;