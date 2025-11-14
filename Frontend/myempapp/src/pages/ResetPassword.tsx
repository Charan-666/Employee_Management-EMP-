import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Container,
  Alert,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { Lock, Visibility, VisibilityOff } from '@mui/icons-material';
import api from '../services/api';
import { toastWithSound } from '../utils/toastWithSound';
import { validators } from '../utils/validation';

const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ password: '', confirmPassword: '' });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (errors.password) {
      setErrors(prev => ({ ...prev, password: '' }));
    }
    // Re-validate confirm password if it exists
    if (confirmPassword && errors.confirmPassword) {
      const confirmError = validators.confirmPassword(value, confirmPassword);
      setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
    }
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    if (errors.confirmPassword) {
      setErrors(prev => ({ ...prev, confirmPassword: '' }));
    }
  };

  const validatePassword = () => {
    const error = validators.password(password);
    setErrors(prev => ({ ...prev, password: error }));
    return !error;
  };

  const validateConfirmPassword = () => {
    const error = validators.confirmPassword(password, confirmPassword);
    setErrors(prev => ({ ...prev, confirmPassword: error }));
    return !error;
  };

  const validateForm = () => {
    const passwordValid = validatePassword();
    const confirmPasswordValid = validateConfirmPassword();
    return passwordValid && confirmPasswordValid;
  };

  const token = searchParams.get('token');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      toastWithSound.error('Invalid reset link');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('ResetToken', token);
      formData.append('NewPassword', password);
      
      await api.post('/auth/reset-password', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toastWithSound.success('Password reset successfully! Please login with your new password.');
      navigate('/login');
    } catch (error: any) {
      toastWithSound.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          bgcolor: '#fffde7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(255, 222, 33, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(244, 208, 63, 0.1) 0%, transparent 50%)'
        }}
      >
        <Container maxWidth="sm">
          <Alert severity="error" sx={{ bgcolor: 'rgba(255, 222, 33, 0.1)', border: '1px solid #FFDE21' }}>
            Invalid reset link. Please request a new password reset.
          </Alert>
        </Container>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#fffde7',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(255, 222, 33, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(244, 208, 63, 0.1) 0%, transparent 50%)'
      }}
    >
      <Container maxWidth="sm">
        <Card 
          sx={{ 
            width: '100%', 
            maxWidth: 450,
            mx: 'auto',
            bgcolor: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(10px)',
            borderRadius: 4,
            border: '1px solid rgba(255, 222, 33, 0.2)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden'
          }}
        >
          <Box 
            sx={{
              bgcolor: 'rgba(255, 222, 33, 0.9)',
              backdropFilter: 'blur(10px)',
              color: '#333',
              py: 3,
              textAlign: 'center'
            }}
          >
            <Box display="flex" alignItems="center" justifyContent="center" mb={1}>
              <Lock sx={{ fontSize: 32, mr: 1, color: '#333' }} />
              <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
                Reset Password
              </Typography>
            </Box>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Create your new password
            </Typography>
          </Box>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="body1" color="textSecondary" align="center" sx={{ mb: 4 }}>
              Enter your new password below
            </Typography>
            
            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="New Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                onBlur={validatePassword}
                margin="normal"
                required
                error={!!errors.password}
                helperText={errors.password || "Password must be at least 6 characters long"}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        sx={{ color: '#FFDE21' }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                      borderColor: '#FFDE21'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#FFDE21'
                    }
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#FFDE21'
                  }
                }}
              />
              <TextField
                fullWidth
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                onBlur={validateConfirmPassword}
                margin="normal"
                required
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                        sx={{ color: '#FFDE21' }}
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                      borderColor: '#FFDE21'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#FFDE21'
                    }
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#FFDE21'
                  }
                }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ 
                  mt: 3, 
                  mb: 2, 
                  bgcolor: '#FFDE21', 
                  color: '#333',
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  '&:hover': { bgcolor: '#F4D03F' },
                  '&:disabled': { bgcolor: 'rgba(255, 222, 33, 0.5)' }
                }}
                disabled={loading}
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </Button>
            </form>
            
            <Box textAlign="center">
              <Button
                variant="text"
                onClick={() => navigate('/login')}
                sx={{
                  color: '#FFDE21',
                  '&:hover': { bgcolor: 'rgba(255, 222, 33, 0.1)' }
                }}
              >
                Back to Login
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default ResetPassword;