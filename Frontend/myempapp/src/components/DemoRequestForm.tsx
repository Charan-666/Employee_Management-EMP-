import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  IconButton,
  Alert,
} from '@mui/material';
import { Close, PlayArrow } from '@mui/icons-material';
import { useFormValidation, validators } from '../utils/validation';

interface DemoRequestFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface FormData {
  fullName: string;
  email: string;
  phone: string;
}

// Memoized styles for performance
const dialogStyles = {
  borderRadius: 3,
  bgcolor: '#FFFACD',
  border: '2px solid #FFDE21'
};

const titleStyles = {
  bgcolor: '#FFDE21',
  color: '#333',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderRadius: '12px 12px 0 0'
};

const contentStyles = { p: 4, bgcolor: '#FFFACD' };
const actionsStyles = { p: 4, pt: 0, bgcolor: '#FFFACD' };

const textFieldStyles = {
  mb: 3,
  '& .MuiOutlinedInput-root': {
    bgcolor: 'white',
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: '#FFDE21'
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: '#FFDE21'
    }
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: '#FFDE21'
  }
};

const DemoRequestForm: React.FC<DemoRequestFormProps> = ({ open, onClose, onSuccess }) => {
  const initialFormData = {
    fullName: '',
    email: '',
    phone: ''
  };

  const validationRules = {
    fullName: validators.name,
    email: validators.email,
    phone: validators.phone,
  };

  const {
    values: formData,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    resetForm
  } = useFormValidation(initialFormData, validationRules);

  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateAll()) {

      setShowSuccess(true);
      
      setTimeout(() => {
        setShowSuccess(false);
        resetForm();
        onClose();
        onSuccess();
      }, 2000);
    }
  }, [validateAll, formData, onClose, onSuccess, resetForm]);



  const handleClose = useCallback(() => {
    resetForm();
    setShowSuccess(false);
    onClose();
  }, [onClose, resetForm]);

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="sm" 
      fullWidth
      PaperProps={{ sx: dialogStyles }}
    >
      <DialogTitle sx={titleStyles}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <PlayArrow sx={{ mr: 1 }} />
          <Typography variant="h6" component="div">
            Request Live Demo
          </Typography>
        </Box>
        <IconButton onClick={handleClose} sx={{ color: '#333' }}>
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={contentStyles}>
        {showSuccess ? (
          <Alert 
            severity="success" 
            sx={{ 
              mb: 2,
              bgcolor: '#FFDE21',
              color: '#333',
              '& .MuiAlert-icon': { color: '#333' }
            }}
          >
            🎉 Demo request submitted! Opening your personalized demo video now...
          </Alert>
        ) : (
          <>
            <Typography variant="h6" sx={{ mb: 1, color: '#333', fontWeight: 'bold' }}>
              📞 Get Your Personalized Demo
            </Typography>
            <Typography variant="body2" sx={{ mb: 4, color: '#666' }}>
              Just 3 quick details and we'll show you how EmpowerHR Pro can transform your business!
            </Typography>

            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="👤 Full Name"
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                onBlur={() => handleBlur('fullName')}
                error={touched.fullName && !!errors.fullName}
                helperText={touched.fullName && errors.fullName}
                sx={textFieldStyles}
                required
              />

              <TextField
                fullWidth
                label="📧 Business Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                error={touched.email && !!errors.email}
                helperText={touched.email && errors.email}
                sx={textFieldStyles}
                required
              />

              <TextField
                fullWidth
                label="📱 Phone Number"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                onBlur={() => handleBlur('phone')}
                error={touched.phone && !!errors.phone}
                helperText={touched.phone && errors.phone || "10 digits starting with 6, 7, 8, or 9"}
                sx={textFieldStyles}
                required
              />
            </Box>
          </>
        )}
      </DialogContent>

      {!showSuccess && (
        <DialogActions sx={actionsStyles}>
          <Button 
            onClick={handleClose}
            sx={{ 
              color: '#666',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.04)' }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            variant="contained"
            sx={{ 
              bgcolor: '#FFDE21', 
              color: '#333',
              '&:hover': { bgcolor: '#F4D03F', transform: 'translateY(-1px)' },
              px: 4,
              py: 1.5,
              fontWeight: 'bold',
              borderRadius: 2,
              transition: 'all 0.3s ease'
            }}
          >
            🚀 Request Demo
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default DemoRequestForm;