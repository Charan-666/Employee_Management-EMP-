import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Container,
  CircularProgress,
  Alert,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { toastWithSound } from '../utils/toastWithSound';
import { useAppDispatch, useAppSelector } from '../hooks';
import { login, clearError } from '../store/slices/authSlice';

const Login: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useAppSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ username: '', password: '' });

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const validateField = (name: string, value: string) => {
    switch (name) {
      case 'username':
        if (!value) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email';
        return '';
      case 'password':
        if (!value) return 'Password is required';
        if (value.length < 6) return 'Password must be at least 6 characters';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const usernameError = validateField('username', formData.username);
    const passwordError = validateField('password', formData.password);
    
    setErrors({
      username: usernameError,
      password: passwordError
    });
    
    // Don't submit if there are validation errors
    if (usernameError || passwordError) {
      return;
    }
    
    try {
      await dispatch(login(formData)).unwrap();
      toastWithSound.success('Login successful! Welcome back!');
    } catch (error: any) {
      toastWithSound.error(error || 'Login failed. Please try again.');
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/app/dashboard" replace />;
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
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
              Onboard360
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, mt: 1 }}>
              Employee Management System
            </Typography>
          </Box>
          <CardContent sx={{ p: 4 }}>
            
            <form onSubmit={handleSubmit}>
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              
              <TextField
                fullWidth
                label="Email"
                name="username"
                type="email"
                value={formData.username}
                onChange={handleChange}
                onBlur={handleBlur}
                margin="normal"
                required
                error={!!errors.username}
                helperText={errors.username}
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
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                margin="normal"
                required
                error={!!errors.password}
                helperText={errors.password}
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
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
              </Button>
            </form>
            
            <Box textAlign="center">
              <Button
                variant="text"
                onClick={() => navigate('/forgot-password')}
                sx={{ 
                  color: '#FFDE21',
                  '&:hover': { bgcolor: 'rgba(255, 222, 33, 0.1)' }
                }}
              >
                Forgot Password?
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default Login;