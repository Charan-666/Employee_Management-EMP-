import React, { useState, useEffect } from 'react';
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
  Avatar,
  IconButton,
} from '@mui/material';
import { PhotoCamera, Visibility, VisibilityOff } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../hooks';
import { completeOnboarding, validateOnboardingToken } from '../store/slices/onboardingSlice';
import { toastWithSound } from '../utils/toastWithSound';

const OnboardingComplete: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.onboarding);

  const token = searchParams.get('token');

  useEffect(() => {
    if (token) {
      dispatch(validateOnboardingToken(token))
        .unwrap()
        .then((result) => {
          setTokenValid(result.isValid);
          if (!result.isValid) {
            toastWithSound.error('Invalid or expired onboarding link');
          }
        })
        .catch(() => {
          setTokenValid(false);
          toastWithSound.error('Failed to validate onboarding link');
        });
    } else {
      setTokenValid(false);
    }
  }, [token, dispatch]);

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePicture(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      toastWithSound.error('Invalid onboarding link');
      return;
    }

    if (password !== confirmPassword) {
      toastWithSound.error('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      toastWithSound.error('Password must be at least 6 characters long');
      return;
    }

    try {
      await dispatch(completeOnboarding({
        onboardingToken: token,
        newPassword: password,
        confirmPassword: confirmPassword,
        profilePicture: profilePicture || undefined,
      })).unwrap();
      toastWithSound.success('Onboarding completed successfully! Please login with your credentials.');
      navigate('/login');
    } catch (error: any) {
      toastWithSound.error(error.message || 'Failed to complete onboarding. Please contact HR.');
    }
  };

  if (tokenValid === false) {
    return (
      <Container maxWidth="sm">
        <Box sx={{ mt: 8 }}>
          <Alert severity="error">
            Invalid or expired onboarding link. Please contact HR for assistance.
          </Alert>
        </Box>
      </Container>
    );
  }

  if (tokenValid === null) {
    return (
      <Container maxWidth="sm">
        <Box sx={{ mt: 8, textAlign: 'center' }}>
          <Typography>Validating onboarding link...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'white',
      py: 4
    }}>
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ pt: 8, pb: 4 }}>
          <Card sx={{
            backgroundColor: '#FFDE21',
            borderRadius: '20px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)'
          }}>
            <CardContent sx={{ p: 5 }}>
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography variant="h3" component="h1" sx={{
                  color: 'black',
                  fontWeight: 'bold',
                  mb: 2
                }}>
                  🚀 Complete Your Onboarding
                </Typography>
                <Typography variant="h6" sx={{ color: '#666', mb: 3 }}>
                  Set up your account to get started
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
                <Box sx={{ position: 'relative' }}>
                  <Avatar
                    src={profilePreview}
                    sx={{ 
                      width: 120, 
                      height: 120, 
                      backgroundColor: 'white', 
                      color: 'black',
                      fontSize: '48px',
                      border: '3px solid black'
                    }}
                  >
                    {!profilePreview && '👤'}
                  </Avatar>
                  <input
                    accept="image/*"
                    style={{ display: 'none' }}
                    id="profile-picture-upload"
                    type="file"
                    onChange={handleProfilePictureChange}
                  />
                  <label htmlFor="profile-picture-upload">
                    <IconButton
                      component="span"
                      sx={{
                        position: 'absolute',
                        bottom: 5,
                        right: 5,
                        backgroundColor: 'black',
                        color: '#FFDE21',
                        width: 40,
                        height: 40,
                        '&:hover': { 
                          backgroundColor: '#333'
                        }
                      }}
                    >
                      <PhotoCamera />
                    </IconButton>
                  </label>
                </Box>
              </Box>
              
              <form onSubmit={handleSubmit}>
                <TextField
                  fullWidth
                  label="🔐 New Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  margin="normal"
                  required
                  helperText="Password must be at least 6 characters long"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                      borderRadius: '10px'
                    }
                  }}
                  InputProps={{
                    endAdornment: (
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        sx={{ color: 'black' }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    ),
                  }}
                />
                <TextField
                  fullWidth
                  label="🔒 Confirm Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  margin="normal"
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                      borderRadius: '10px'
                    }
                  }}
                  InputProps={{
                    endAdornment: (
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                        sx={{ color: 'black' }}
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    ),
                  }}
                />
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
                    }
                  }}
                  disabled={loading}
                >
                  {loading ? '🔄 Completing...' : '🚀 Complete Onboarding'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </Box>
      </Container>
    </Box>
  );
};

export default OnboardingComplete;