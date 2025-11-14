import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Container,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import { Email, Security, Lock } from '@mui/icons-material';
import api from '../services/api';
import { toastWithSound } from '../utils/toastWithSound';
import { validators } from '../utils/validation';

const ForgotPassword: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ email: '', otp: '' });
  const navigate = useNavigate();

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (errors.email) {
      setErrors(prev => ({ ...prev, email: '' }));
    }
  };

  const handleOtpChange = (value: string) => {
    setOtp(value);
    if (errors.otp) {
      setErrors(prev => ({ ...prev, otp: '' }));
    }
  };

  const validateEmail = () => {
    const error = validators.email(email);
    setErrors(prev => ({ ...prev, email: error }));
    return !error;
  };

  const validateOtp = () => {
    const error = validators.otp(otp);
    setErrors(prev => ({ ...prev, otp: error }));
    return !error;
  };

  const steps = ['Enter Email', 'Verify OTP', 'Check Email'];

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEmail()) {
      return;
    }
    
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('Email', email);
      await api.post('/auth/forgot-password', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toastWithSound.success('OTP sent to your email address');
      setActiveStep(1);
    } catch (error: any) {
      toastWithSound.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateOtp()) {
      return;
    }
    
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('Email', email);
      formData.append('OtpCode', otp);
      const response = await api.post('/auth/verify-otp', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toastWithSound.success('OTP verified! Check your email for reset link');
      setActiveStep(2);
    } catch (error: any) {
      toastWithSound.error(error.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <form onSubmit={handleSendOtp}>
            <Box display="flex" alignItems="center" mb={2}>
              <Email sx={{ mr: 1, color: '#FFDE21' }} />
              <Typography variant="h6">Enter Your Email</Typography>
            </Box>
            <TextField
              fullWidth
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              onBlur={validateEmail}
              margin="normal"
              required
              error={!!errors.email}
              helperText={errors.email}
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
                bgcolor: '#FFDE21', 
                color: '#333',
                '&:hover': { bgcolor: '#F4D03F' },
                '&:disabled': { bgcolor: 'rgba(255, 222, 33, 0.5)' }
              }}
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </Button>
          </form>
        );
      
      case 1:
        return (
          <form onSubmit={handleVerifyOtp}>
            <Box display="flex" alignItems="center" mb={2}>
              <Security sx={{ mr: 1, color: '#FFDE21' }} />
              <Typography variant="h6">Enter OTP</Typography>
            </Box>
            <Typography variant="body2" color="textSecondary" mb={2}>
              We've sent a 6-digit code to {email}
            </Typography>
            <TextField
              fullWidth
              label="OTP Code"
              value={otp}
              onChange={(e) => handleOtpChange(e.target.value)}
              onBlur={validateOtp}
              margin="normal"
              required
              error={!!errors.otp}
              helperText={errors.otp}
              inputProps={{ maxLength: 6 }}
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
                bgcolor: '#FFDE21', 
                color: '#333',
                '&:hover': { bgcolor: '#F4D03F' },
                '&:disabled': { bgcolor: 'rgba(255, 222, 33, 0.5)' }
              }}
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </Button>
          </form>
        );
      
      case 2:
        return (
          <Box textAlign="center">
            <Lock sx={{ fontSize: 60, mb: 2, color: '#FFDE21' }} />
            <Typography variant="h6" gutterBottom>
              Reset Link Sent!
            </Typography>
            <Typography variant="body2" color="textSecondary" mb={3}>
              We've sent a password reset link to {email}. 
              Click the link in your email to reset your password.
            </Typography>
            <Button
              variant="outlined"
              onClick={() => navigate('/login')}
              sx={{
                borderColor: '#FFDE21',
                color: '#FFDE21',
                '&:hover': {
                  borderColor: '#F4D03F',
                  bgcolor: 'rgba(255, 222, 33, 0.1)'
                }
              }}
            >
              Back to Login
            </Button>
          </Box>
        );
      
      default:
        return null;
    }
  };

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
            maxWidth: 500,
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
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
              Reset Password
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, mt: 1 }}>
              Recover your account access
            </Typography>
          </Box>
          <CardContent sx={{ p: 4 }}>
            <Stepper activeStep={activeStep} sx={{ mb: 4, '& .MuiStepIcon-root.Mui-active': { color: '#FFDE21' }, '& .MuiStepIcon-root.Mui-completed': { color: '#FFDE21' } }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
            
            {renderStepContent()}
            
            {activeStep !== 2 && (
              <Box textAlign="center" mt={3}>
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
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default ForgotPassword;