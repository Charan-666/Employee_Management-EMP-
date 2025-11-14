import React, { useEffect, useState, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Grid,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  InputAdornment,
  Divider,
  Badge,
} from '@mui/material';
import { 
  Edit, 
  Person, 
  PhotoCamera, 
  Visibility, 
  VisibilityOff,
  Lock,
  Email,
  Work,
  CalendarToday,
  CurrencyRupee
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../hooks';
import { fetchEmployeeById } from '../store/slices/employeeSlice';
import { fetchDepartments } from '../store/slices/departmentSlice';
import { fetchDesignations } from '../store/slices/designationSlice';
import api from '../services/api';
import { toastWithSound } from '../utils/toastWithSound';
import { useFormValidation, validators } from '../utils/validation';

const Profile: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { currentEmployee } = useAppSelector((state) => state.employee);
  const { departments } = useAppSelector((state) => state.department);
  const { designations } = useAppSelector((state) => state.designation);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [profilePicture, setProfilePicture] = useState<string | null>(
    localStorage.getItem(`profilePicture_${user?.employeeId}`)
  );
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const initialPasswordData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  const passwordValidationRules = {
    currentPassword: validators.required,
    newPassword: validators.password,
    confirmPassword: (value: string, formData: any) => validators.confirmPassword(formData?.newPassword || '', value),
  };

  const {
    values: passwordData,
    errors: passwordErrors,
    touched: passwordTouched,
    handleChange: handlePasswordChange,
    handleBlur: handlePasswordBlur,
    validateAll: validatePasswordForm,
    resetForm: resetPasswordForm
  } = useFormValidation(initialPasswordData, passwordValidationRules);

  useEffect(() => {
    if (user?.employeeId) {
      dispatch(fetchEmployeeById(user.employeeId));
      dispatch(fetchDepartments());
      dispatch(fetchDesignations());
      
      // Load user-specific profile picture
      const userProfilePic = localStorage.getItem(`profilePicture_${user.employeeId}`);
      setProfilePicture(userProfilePic);
    }
  }, [dispatch, user?.employeeId]);

  const handleProfilePictureChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setProfilePicture(result);
        // Save to localStorage to sync with navbar
        localStorage.setItem(`profilePicture_${user?.employeeId}`, result);
        // Trigger storage event for other components
        window.dispatchEvent(new StorageEvent('storage', {
          key: `profilePicture_${user?.employeeId}`,
          newValue: result
        }));
        // Here you would typically upload to server
        toastWithSound.success('Profile picture updated successfully!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChangePassword = async () => {
    if (!validatePasswordForm()) {
      toastWithSound.error('Please fix all validation errors');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('CurrentPassword', passwordData.currentPassword);
      formData.append('NewPassword', passwordData.newPassword);
      
      await api.post('/auth/change-password', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      toastWithSound.success('Password changed successfully');
      setPasswordOpen(false);
      resetPasswordForm();
    } catch (error: any) {
      toastWithSound.error(error.response?.data?.message || 'Failed to change password');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Onboarding': return 'info';
      case 'Resigned': return 'warning';
      case 'Terminated': return 'error';
      default: return 'default';
    }
  };

  const getDepartmentName = (departmentId: number) => {
    if (!departmentId) return 'Not Assigned';
    // For terminated employees, show "Not Assigned" instead of "Loading..."
    if (currentEmployee?.status === 'Terminated') return 'Not Assigned';
    if (!departments.length) return 'Loading...';
    const department = departments.find(d => d.departmentId === departmentId);
    return department?.name || 'Not Assigned';
  };

  const getDesignationName = (designationId: number) => {
    if (!designationId) return 'Not Assigned';
    // For terminated employees, show "Not Assigned" instead of "Loading..."
    if (currentEmployee?.status === 'Terminated') return 'Not Assigned';
    if (!designations.length) return 'Loading...';
    const designation = designations.find(d => d.designationId === designationId);
    return designation?.title || 'Not Assigned';
  };

  const { loading, error } = useAppSelector((state) => state.employee);

  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="400px"
        sx={{ bgcolor: '#FFFACD', borderRadius: 2, p: 4 }}
      >
        <Typography variant="h6" sx={{ color: '#B8860B' }}>Loading profile...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box 
        display="flex" 
        flexDirection="column"
        justifyContent="center" 
        alignItems="center" 
        minHeight="400px"
        sx={{ bgcolor: '#FFFACD', borderRadius: 2, p: 4 }}
      >
        <Typography variant="h6" sx={{ color: '#B8860B', mb: 2 }}>Error loading profile</Typography>
        <Typography variant="body2" sx={{ color: '#666' }}>{error}</Typography>
      </Box>
    );
  }

  if (!currentEmployee) {
    console.log('No current employee, showing fallback');
    return (
      <Box sx={{ bgcolor: '#FFFACD', minHeight: '100vh', p: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ color: '#B8860B', fontWeight: 'bold', mb: 4 }}>
          My Profile
        </Typography>
        <Box 
          display="flex" 
          flexDirection="column"
          justifyContent="center" 
          alignItems="center" 
          minHeight="400px"
          sx={{ bgcolor: 'rgba(255, 255, 255, 0.9)', borderRadius: 2, p: 4 }}
        >
          <Typography variant="h6" sx={{ color: '#B8860B', mb: 2 }}>No profile data found</Typography>
          <Typography variant="body2" sx={{ color: '#666', mb: 2 }}>Employee ID: {user?.employeeId}</Typography>
          <Typography variant="body2" sx={{ color: '#666', mb: 2 }}>Loading: {loading ? 'Yes' : 'No'}</Typography>
          <Typography variant="body2" sx={{ color: '#666' }}>Error: {error || 'None'}</Typography>
        </Box>
      </Box>
    );
  }



  return (
    <Box sx={{ bgcolor: '#FFFACD', minHeight: '100vh', p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ color: '#B8860B', fontWeight: 'bold', mb: 4 }}>
        My Profile
      </Typography>

      <Grid container spacing={4}>
        {/* Profile Picture & Basic Info */}
        <Grid item xs={12} md={4}>
          <Card 
            sx={{ 
              bgcolor: 'rgba(255, 255, 255, 0.9)',
              border: '2px solid #FFDE21',
              borderRadius: 3,
              boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
            }}
          >
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <Badge
                overlap="circular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                badgeContent={
                  <IconButton
                    sx={{ 
                      bgcolor: '#FFDE21', 
                      color: '#333',
                      width: 32,
                      height: 32,
                      '&:hover': { bgcolor: '#F4D03F' }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <PhotoCamera sx={{ fontSize: 16 }} />
                  </IconButton>
                }
              >
                <Avatar 
                  sx={{ 
                    width: 120, 
                    height: 120, 
                    mx: 'auto', 
                    mb: 3,
                    border: '4px solid #FFDE21',
                    bgcolor: profilePicture ? 'transparent' : '#F4D03F'
                  }}
                  src={profilePicture || undefined}
                >
                  {!profilePicture && <Person sx={{ fontSize: 60, color: '#333' }} />}
                </Avatar>
              </Badge>
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleProfilePictureChange}
                accept="image/*"
                style={{ display: 'none' }}
              />
              
              <Typography variant="h5" gutterBottom sx={{ color: '#333', fontWeight: 'bold' }}>
                {currentEmployee.firstName} {currentEmployee.lastName}
              </Typography>
              
              <Chip 
                label={currentEmployee.status}
                color={getStatusColor(currentEmployee.status)}
                sx={{ mb: 3, fontWeight: 600 }}
              />
              
              <Button
                variant="contained"
                startIcon={<Lock />}
                onClick={() => setPasswordOpen(true)}
                fullWidth
                sx={{
                  bgcolor: '#FFDE21',
                  color: '#333',
                  fontWeight: 'bold',
                  py: 1.5,
                  '&:hover': { bgcolor: '#F4D03F' }
                }}
              >
                Change Password
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Detailed Information */}
        <Grid item xs={12} md={8}>
          <Card 
            sx={{ 
              bgcolor: 'rgba(255, 255, 255, 0.9)',
              border: '2px solid #FFDE21',
              borderRadius: 3,
              boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" gutterBottom sx={{ color: '#B8860B', fontWeight: 'bold', mb: 3 }}>
                Personal Information
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Work sx={{ color: '#FFDE21', mr: 2 }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                        Employee ID
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold' }}>
                        EMP{currentEmployee.employeeId}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Email sx={{ color: '#FFDE21', mr: 2 }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                        Email Address
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold' }}>
                        {currentEmployee.email}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <CalendarToday sx={{ color: '#FFDE21', mr: 2 }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                        Date of Joining
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold' }}>
                        {new Date(currentEmployee.dateOfJoining).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Work sx={{ color: '#FFDE21', mr: 2 }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                        Department
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold' }}>
                        {getDepartmentName(currentEmployee.departmentId)}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Person sx={{ color: '#FFDE21', mr: 2 }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                        Designation
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold' }}>
                        {getDesignationName(currentEmployee.designationId)}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <CurrencyRupee sx={{ color: '#FFDE21', mr: 2 }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                        Base Salary
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold' }}>
                        {(() => {
                          const salary = currentEmployee.baseSalary;
                          const numSalary = parseFloat(String(salary || 0));
                          return numSalary > 0 ? `₹${numSalary.toLocaleString('en-IN')}` : 'Not Set';
                        })()}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Change Password Dialog */}
      <Dialog 
        open={passwordOpen} 
        onClose={() => setPasswordOpen(false)} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'rgba(255, 255, 255, 0.95)',
            border: '2px solid #FFDE21',
            borderRadius: 3
          }
        }}
      >
        <DialogTitle sx={{ bgcolor: '#FFDE21', color: '#333', fontWeight: 'bold' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Lock sx={{ mr: 1 }} />
            Change Password
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <TextField
            fullWidth
            label="Current Password"
            type={showCurrentPassword ? 'text' : 'password'}
            value={passwordData.currentPassword}
            onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
            onBlur={() => handlePasswordBlur('currentPassword')}
            error={passwordTouched.currentPassword && !!passwordErrors.currentPassword}
            helperText={passwordTouched.currentPassword && passwordErrors.currentPassword}
            margin="normal"
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    sx={{ color: '#FFDE21' }}
                  >
                    {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': { borderColor: '#FFDE21' },
                '&.Mui-focused fieldset': { borderColor: '#FFDE21' }
              },
              '& .MuiInputLabel-root.Mui-focused': { color: '#FFDE21' }
            }}
          />
          <TextField
            fullWidth
            label="New Password"
            type={showNewPassword ? 'text' : 'password'}
            value={passwordData.newPassword}
            onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
            onBlur={() => handlePasswordBlur('newPassword')}
            error={passwordTouched.newPassword && !!passwordErrors.newPassword}
            helperText={passwordTouched.newPassword && passwordErrors.newPassword || "Password must be at least 6 characters long"}
            margin="normal"
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    sx={{ color: '#FFDE21' }}
                  >
                    {showNewPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': { borderColor: '#FFDE21' },
                '&.Mui-focused fieldset': { borderColor: '#FFDE21' }
              },
              '& .MuiInputLabel-root.Mui-focused': { color: '#FFDE21' }
            }}
          />
          <TextField
            fullWidth
            label="Confirm New Password"
            type={showConfirmPassword ? 'text' : 'password'}
            value={passwordData.confirmPassword}
            onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
            onBlur={() => handlePasswordBlur('confirmPassword')}
            error={passwordTouched.confirmPassword && !!passwordErrors.confirmPassword}
            helperText={passwordTouched.confirmPassword && passwordErrors.confirmPassword}
            margin="normal"
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    sx={{ color: '#FFDE21' }}
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': { borderColor: '#FFDE21' },
                '&.Mui-focused fieldset': { borderColor: '#FFDE21' }
              },
              '& .MuiInputLabel-root.Mui-focused': { color: '#FFDE21' }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={() => setPasswordOpen(false)}
            sx={{ color: '#666' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleChangePassword} 
            variant="contained"
            sx={{
              bgcolor: '#FFDE21',
              color: '#333',
              fontWeight: 'bold',
              '&:hover': { bgcolor: '#F4D03F' }
            }}
          >
            Change Password
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Profile;