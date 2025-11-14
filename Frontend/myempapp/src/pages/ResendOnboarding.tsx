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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Email } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../hooks';
import { fetchEmployees } from '../store/slices/employeeSlice';
import { resendOnboardingEmail } from '../store/slices/onboardingSlice';
import { toastWithSound } from '../utils/toastWithSound';

const ResendOnboarding: React.FC = () => {
  const dispatch = useAppDispatch();
  const { employees } = useAppSelector((state) => state.employee);
  const { loading } = useAppSelector((state) => state.onboarding);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [confirmDialog, setConfirmDialog] = useState(false);

  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  const onboardingEmployees = employees.filter(emp => emp.status === 'Onboarding');

  const handleResendClick = (employee: any) => {
    setSelectedEmployee(employee);
    setConfirmDialog(true);
  };

  const handleConfirmResend = async () => {
    if (!selectedEmployee) return;

    try {
      await dispatch(resendOnboardingEmail(selectedEmployee.employeeId)).unwrap();
      toastWithSound.success('Onboarding email resent successfully!');
      setConfirmDialog(false);
      setSelectedEmployee(null);
    } catch (error: any) {
      toastWithSound.error(error.message || 'Failed to resend onboarding email');
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FFDE21 0%, #FFF8DC 100%)',
      py: 4
    }}>
      <Container maxWidth="lg">
            <Typography variant="h4" component="h1" gutterBottom align="center">
              Resend Onboarding Emails
            </Typography>
            <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 4 }}>
              Resend onboarding emails to employees who haven't completed their setup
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
                      <TableCell><strong>Date of Joining</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                      <TableCell><strong>Action</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {onboardingEmployees.map((employee) => (
                      <TableRow key={employee.employeeId}>
                        <TableCell>{employee.employeeId}</TableCell>
                        <TableCell>{employee.firstName} {employee.lastName}</TableCell>
                        <TableCell>{employee.email}</TableCell>
                        <TableCell>
                          {new Date(employee.dateOfJoining).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={employee.status} 
                            color="warning"
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="contained"
                            startIcon={<Email />}
                            onClick={() => handleResendClick(employee)}
                            sx={{ 
                              backgroundColor: 'black', 
                              color: '#FFDE21',
                              '&:hover': { backgroundColor: '#333' }
                            }}
                            size="small"
                          >
                            Resend Email
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
      </Container>

      <Dialog
        open={confirmDialog}
        onClose={() => setConfirmDialog(false)}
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
            {selectedEmployee?.firstName} {selectedEmployee?.lastName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Email: {selectedEmployee?.email}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            This will generate a new onboarding token and send a fresh email with the completion link.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setConfirmDialog(false)}
            sx={{ color: 'black' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleConfirmResend}
            variant="contained"
            disabled={loading}
            sx={{ 
              backgroundColor: 'black', 
              color: '#FFDE21',
              '&:hover': { backgroundColor: '#333' }
            }}
          >
            {loading ? 'Sending...' : 'Resend Email'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ResendOnboarding;