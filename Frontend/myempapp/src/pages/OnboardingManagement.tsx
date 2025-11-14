import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { Email, Refresh } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../hooks';
import { fetchEmployees } from '../store/slices/employeeSlice';
import { resendOnboardingEmail } from '../store/slices/onboardingSlice';
import { toastWithSound } from '../utils/toastWithSound';

const OnboardingManagement: React.FC = () => {
  const dispatch = useAppDispatch();
  const { employees, loading } = useAppSelector((state) => state.employee);
  const { loading: onboardingLoading } = useAppSelector((state) => state.onboarding);
  const [resendDialog, setResendDialog] = useState<{ open: boolean; employee: any | null }>({
    open: false,
    employee: null,
  });

  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  const onboardingEmployees = employees.filter(emp => emp.status === 'Onboarding');

  const handleResendEmail = async () => {
    if (!resendDialog.employee) return;

    try {
      await dispatch(resendOnboardingEmail(resendDialog.employee.employeeId)).unwrap();
      toastWithSound.success('Onboarding email resent successfully!');
      setResendDialog({ open: false, employee: null });
    } catch (error: any) {
      toastWithSound.error(error.message || 'Failed to resend onboarding email');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Onboarding':
        return 'warning';
      case 'Active':
        return 'success';
      case 'Inactive':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4 }}>
        <Card sx={{ backgroundColor: '#FFDE21', color: 'black' }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom align="center">
              Onboarding Management
            </Typography>
            <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 4 }}>
              Manage pending onboarding requests and resend emails
            </Typography>

            {onboardingEmployees.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="text.secondary">
                  No pending onboarding requests
                </Typography>
              </Box>
            ) : (
              <TableContainer component={Paper} sx={{ backgroundColor: 'white' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#FFFACD' }}>
                      <TableCell><strong>Employee ID</strong></TableCell>
                      <TableCell><strong>Name</strong></TableCell>
                      <TableCell><strong>Email</strong></TableCell>
                      <TableCell><strong>Department</strong></TableCell>
                      <TableCell><strong>Designation</strong></TableCell>
                      <TableCell><strong>Date of Joining</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                      <TableCell><strong>Actions</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {onboardingEmployees.map((employee) => (
                      <TableRow key={employee.employeeId}>
                        <TableCell>{employee.employeeId}</TableCell>
                        <TableCell>{employee.firstName} {employee.lastName}</TableCell>
                        <TableCell>{employee.email}</TableCell>
                        <TableCell>{employee.departmentId}</TableCell>
                        <TableCell>{employee.designationId}</TableCell>
                        <TableCell>
                          {new Date(employee.dateOfJoining).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={employee.status} 
                            color={getStatusColor(employee.status) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton
                            onClick={() => setResendDialog({ open: true, employee })}
                            sx={{ color: '#B8860B' }}
                            title="Resend Onboarding Email"
                          >
                            <Email />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </Box>

      <Dialog
        open={resendDialog.open}
        onClose={() => setResendDialog({ open: false, employee: null })}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { backgroundColor: '#FFDE21', color: 'black' }
        }}
      >
        <DialogTitle>Resend Onboarding Email</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Are you sure you want to resend the onboarding email to:
          </Typography>
          <Typography variant="h6" sx={{ mb: 1 }}>
            {resendDialog.employee?.firstName} {resendDialog.employee?.lastName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Email: {resendDialog.employee?.email}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            This will generate a new onboarding token and temporary password.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setResendDialog({ open: false, employee: null })}
            sx={{ color: 'black' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleResendEmail}
            variant="contained"
            disabled={onboardingLoading}
            sx={{ 
              backgroundColor: 'black', 
              color: '#FFDE21',
              '&:hover': { backgroundColor: '#333' }
            }}
          >
            {onboardingLoading ? 'Sending...' : 'Resend Email'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default OnboardingManagement;