import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Container,
  Grid,
  MenuItem,
  Alert,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '../hooks';
import { initiateOnboarding } from '../store/slices/onboardingSlice';
import { fetchDepartments } from '../store/slices/departmentSlice';
import { fetchDesignations } from '../store/slices/designationSlice';
import { fetchEmployees } from '../store/slices/employeeSlice';
import { toastWithSound } from '../utils/toastWithSound';

const OnboardingInitiate: React.FC = () => {
  const dispatch = useAppDispatch();
  const { loading, error, onboardingResponse } = useAppSelector((state) => state.onboarding);
  const { departments } = useAppSelector((state) => state.department);
  const { designations } = useAppSelector((state) => state.designation);
  const { employees } = useAppSelector((state) => state.employee);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    departmentId: '',
    designationId: '',
    role: 'Employee',
    baseSalary: '',
    dateOfJoining: new Date().toISOString().split('T')[0],
    managerId: '',
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    dispatch(fetchDepartments());
    dispatch(fetchDesignations());
    dispatch(fetchEmployees());
  }, [dispatch]);

  const validateField = (name: string, value: string | number) => {
    const newErrors = { ...errors };
    const stringValue = String(value);
    
    switch (name) {
      case 'firstName':
      case 'lastName':
        if (!stringValue.trim()) {
          newErrors[name] = 'This field is required';
        } else if (stringValue.length < 2) {
          newErrors[name] = 'Must be at least 2 characters';
        } else {
          delete newErrors[name];
        }
        break;
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!stringValue.trim()) {
          newErrors[name] = 'Email is required';
        } else if (!emailRegex.test(stringValue)) {
          newErrors[name] = 'Please enter a valid email';
        } else {
          delete newErrors[name];
        }
        break;
      case 'baseSalary':
        if (!stringValue || parseFloat(stringValue) <= 0) {
          newErrors[name] = 'Please enter a valid salary';
        } else {
          delete newErrors[name];
        }
        break;
      case 'departmentId':
      case 'designationId':
      case 'managerId':
        if (!stringValue) {
          newErrors[name] = 'This field is required';
        } else {
          delete newErrors[name];
        }
        break;
      default:
        if (!stringValue.trim()) {
          newErrors[name] = 'This field is required';
        } else {
          delete newErrors[name];
        }
    }
    
    setErrors(newErrors);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  const isFormValid = () => {
    return Object.keys(errors).length === 0 && 
           formData.firstName && 
           formData.lastName && 
           formData.email && 
           formData.departmentId && 
           formData.designationId && 
           formData.baseSalary;
  };

  const getProgressStep = () => {
    const requiredFields = ['firstName', 'lastName', 'email', 'departmentId', 'designationId', 'baseSalary'];
    const filledFields = requiredFields.filter(field => formData[field as keyof typeof formData]);
    const progress = filledFields.length / requiredFields.length;
    
    if (onboardingResponse) return 2; // Email sent
    if (progress >= 1 && isFormValid()) return 1; // Form complete
    return 0; // Form in progress
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      departmentId: parseInt(formData.departmentId),
      designationId: parseInt(formData.designationId),
      role: formData.role,
      baseSalary: parseFloat(formData.baseSalary),
      dateOfJoining: formData.dateOfJoining,
      managerId: formData.managerId ? parseInt(formData.managerId) : undefined,
    };

    try {
      await dispatch(initiateOnboarding(submitData)).unwrap();
      toastWithSound.success('Onboarding initiated successfully! Email sent to employee.');
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        departmentId: '',
        designationId: '',
        role: 'Employee',
        baseSalary: '',
        dateOfJoining: new Date().toISOString().split('T')[0],
        managerId: '',
      });
      setErrors({});
    } catch (error: any) {
      toastWithSound.error(error.message || 'Failed to initiate onboarding');
    }
  };

  const activeManagers = employees.filter(emp => emp.status === 'Active');

  const fieldStyle = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'white',
      borderRadius: '10px'
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FFDE21 0%, #FFF8DC 100%)',
      py: 4
    }}>
      <Container maxWidth="md">
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography variant="h3" component="h1" sx={{
                  color: 'black',
                  fontWeight: 'bold',
                  mb: 2
                }}>
                  🚀 Initiate Employee Onboarding
                </Typography>
                <Typography variant="h6" sx={{ color: '#666', mb: 3 }}>
                  Welcome new talent to the team!
                </Typography>
                
                {/* Progress Steps */}
                <Box sx={{ mb: 4, px: 2 }}>
                  <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '600px', mx: 'auto' }}>
                    {/* Progress Line */}
                    <Box sx={{
                      position: 'absolute',
                      top: '50%',
                      left: '10%',
                      right: '10%',
                      height: '4px',
                      backgroundColor: 'rgba(0, 0, 0, 0.1)',
                      borderRadius: '2px',
                      zIndex: 1
                    }}>
                      <Box sx={{
                        height: '100%',
                        backgroundColor: 'black',
                        borderRadius: '2px',
                        width: `${(getProgressStep() / 2) * 100}%`,
                        transition: 'width 0.5s ease'
                      }} />
                    </Box>
                    
                    {[
                      { icon: '📝', label: 'Fill Details', desc: 'Enter employee information' },
                      { icon: '📧', label: 'Send Email', desc: 'Onboarding email sent' },
                      { icon: '✅', label: 'Complete', desc: 'Process finished' }
                    ].map((step, index) => {
                      const currentStep = getProgressStep();
                      const isCompleted = index < currentStep;
                      const isActive = index === currentStep;
                      const isPending = index > currentStep;
                      
                      return (
                        <Box key={index} sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 1,
                          zIndex: 2,
                          position: 'relative'
                        }}>
                          <Box sx={{
                            width: 60,
                            height: 60,
                            borderRadius: '50%',
                            background: isCompleted ? 'linear-gradient(135deg, #4caf50, #45a049)' : 
                                       isActive ? 'linear-gradient(135deg, #FFDE21, #B8860B)' : 
                                       'rgba(0, 0, 0, 0.1)',
                            color: isCompleted ? 'white' : isActive ? 'black' : '#999',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '24px',
                            fontWeight: 'bold',
                            border: isActive ? '3px solid black' : isCompleted ? '3px solid #4caf50' : '3px solid transparent',
                            boxShadow: isActive ? '0 0 20px rgba(255, 222, 33, 0.5)' : 
                                      isCompleted ? '0 0 15px rgba(76, 175, 80, 0.3)' : 'none',
                            transition: 'all 0.3s ease',
                            animation: isActive ? 'glow 2s ease-in-out infinite alternate' : 'none',
                            '@keyframes glow': {
                              '0%': { boxShadow: '0 0 20px rgba(255, 222, 33, 0.5)' },
                              '100%': { boxShadow: '0 0 30px rgba(255, 222, 33, 0.8), 0 0 40px rgba(255, 222, 33, 0.3)' }
                            }
                          }}>
                            {isCompleted ? '✓' : step.icon}
                          </Box>
                          
                          <Box sx={{ textAlign: 'center', minWidth: '120px' }}>
                            <Typography variant="subtitle2" sx={{ 
                              color: isCompleted ? '#4caf50' : isActive ? 'black' : '#666',
                              fontWeight: 'bold',
                              mb: 0.5
                            }}>
                              {step.label}
                            </Typography>
                            <Typography variant="caption" sx={{ 
                              color: isCompleted ? '#4caf50' : isActive ? '#B8860B' : '#999',
                              fontSize: '11px',
                              lineHeight: 1.2
                            }}>
                              {step.desc}
                            </Typography>
                          </Box>
                          
                          {/* Step Status Indicator */}
                          <Box sx={{
                            position: 'absolute',
                            top: -8,
                            right: -8,
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            backgroundColor: isCompleted ? '#4caf50' : isActive ? '#FFDE21' : 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '10px',
                            fontWeight: 'bold',
                            color: isCompleted ? 'white' : 'black',
                            border: isActive ? '2px solid black' : 'none'
                          }}>
                            {isCompleted ? '✓' : isActive ? index + 1 : ''}
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                  
                  {/* Progress Text */}
                  <Box sx={{ textAlign: 'center', mt: 3 }}>
                    <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                      Step {getProgressStep() + 1} of 3: {[
                        'Complete the employee details form',
                        'Onboarding email will be sent automatically',
                        'Employee onboarding process completed'
                      ][getProgressStep()]}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {onboardingResponse && (
                <Alert severity="success" sx={{ mb: 3, borderRadius: '15px' }}>
                  Employee created successfully! Onboarding email sent to {onboardingResponse.email}
                </Alert>
              )}

              <form onSubmit={handleSubmit}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="👤 First Name"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                      sx={fieldStyle}
                      error={!!errors.firstName}
                      helperText={errors.firstName}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="👤 Last Name"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                      sx={fieldStyle}
                      error={!!errors.lastName}
                      helperText={errors.lastName}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="📧 Email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      sx={fieldStyle}
                      error={!!errors.email}
                      helperText={errors.email}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      select
                      label="🏢 Department"
                      name="departmentId"
                      value={formData.departmentId}
                      onChange={handleInputChange}
                      required
                      sx={fieldStyle}
                      error={!!errors.departmentId}
                      helperText={errors.departmentId}
                    >
                      {departments.map((dept) => (
                        <MenuItem key={dept.departmentId} value={dept.departmentId}>
                          {dept.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      select
                      label="💼 Designation"
                      name="designationId"
                      value={formData.designationId}
                      onChange={handleInputChange}
                      required
                      sx={fieldStyle}
                      error={!!errors.designationId}
                      helperText={errors.designationId}
                    >
                      {designations.map((desig) => (
                        <MenuItem key={desig.designationId} value={desig.designationId}>
                          {desig.title}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      select
                      label="🎭 Role"
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      required
                      sx={fieldStyle}
                    >
                      <MenuItem value="Employee">Employee</MenuItem>
                      <MenuItem value="Manager">Manager</MenuItem>
                      <MenuItem value="HR">HR</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="💰 Base Salary"
                      name="baseSalary"
                      type="number"
                      value={formData.baseSalary}
                      onChange={handleInputChange}
                      required
                      sx={fieldStyle}
                      error={!!errors.baseSalary}
                      helperText={errors.baseSalary}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="📅 Date of Joining"
                      name="dateOfJoining"
                      type="date"
                      value={formData.dateOfJoining}
                      onChange={handleInputChange}
                      required
                      sx={fieldStyle}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      select
                      label="👨💼 Manager (Optional)"
                      name="managerId"
                      value={formData.managerId}
                      onChange={handleInputChange}
                      sx={fieldStyle}
                    >
                      <MenuItem value="">No Manager</MenuItem>
                      {activeManagers.map((manager) => (
                        <MenuItem key={manager.employeeId} value={manager.employeeId}>
                          {manager.firstName} {manager.lastName}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                </Grid>
                
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{ 
                    mt: 4, 
                    mb: 2,
                    height: '56px',
                    borderRadius: '15px',
                    backgroundColor: 'black',
                    color: '#FFDE21',
                    fontSize: '18px',
                    fontWeight: 'bold',
                    '&:hover': { 
                      backgroundColor: '#333'
                    },
                    '&:disabled': {
                      backgroundColor: 'rgba(0, 0, 0, 0.3)'
                    }
                  }}
                  disabled={loading || !isFormValid()}
                >
                  {loading ? '🔄 Initiating...' : '🚀 Initiate Onboarding'}
                </Button>
              </form>
      </Container>
    </Box>
  );
};

export default OnboardingInitiate;