import React from 'react';

// Validation utility functions
export const validators = {
  required: (value: string) => !value?.trim() ? 'This field is required' : '',
  
  email: (value: string) => {
    if (!value?.trim()) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email';
    return '';
  },
  
  password: (value: string) => {
    if (!value) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters';
    return '';
  },
  
  confirmPassword: (password: string, confirmPassword: string) => {
    if (!confirmPassword) return 'Please confirm your password';
    if (password !== confirmPassword) return 'Passwords do not match';
    return '';
  },
  
  phone: (value: string) => {
    if (!value?.trim()) return 'Phone number is required';
    // Indian phone number: 10 digits starting with 6,7,8,9
    if (!/^[6-9]\d{9}$/.test(value.replace(/\s+/g, ''))) {
      return 'Phone number must be 10 digits starting with 6, 7, 8, or 9';
    }
    return '';
  },
  
  amount: (value: string) => {
    if (!value?.trim()) return 'Amount is required';
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) return 'Please enter a valid amount greater than 0';
    if (num > 1000000) return 'Amount cannot exceed ₹10,00,000';
    return '';
  },
  
  salary: (value: string) => {
    if (!value?.trim()) return 'Salary is required';
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) return 'Please enter a valid salary';
    if (num < 10000) return 'Minimum salary is ₹10,000';
    if (num > 10000000) return 'Maximum salary is ₹1,00,00,000';
    return '';
  },
  
  name: (value: string) => {
    if (!value?.trim()) return 'Name is required';
    if (value.trim().length < 2) return 'Name must be at least 2 characters';
    if (!/^[a-zA-Z\s]+$/.test(value)) return 'Name can only contain letters and spaces';
    return '';
  },
  
  date: (value: string) => {
    if (!value) return 'Date is required';
    const date = new Date(value);
    if (isNaN(date.getTime())) return 'Please enter a valid date';
    return '';
  },
  
  futureDate: (value: string) => {
    if (!value) return 'Date is required';
    const date = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) return 'Date cannot be in the past';
    return '';
  },
  
  pastDate: (value: string) => {
    if (!value) return 'Date is required';
    const date = new Date(value);
    const today = new Date();
    if (date > today) return 'Date cannot be in the future';
    return '';
  },
  
  otp: (value: string) => {
    if (!value?.trim()) return 'OTP is required';
    if (!/^\d{6}$/.test(value)) return 'OTP must be 6 digits';
    return '';
  },
  
  select: (value: string | number) => {
    if (!value && value !== 0) return 'Please select an option';
    return '';
  },
  
  minLength: (min: number) => (value: string) => {
    if (!value?.trim()) return 'This field is required';
    if (value.trim().length < min) return `Minimum ${min} characters required`;
    return '';
  },
  
  maxLength: (max: number) => (value: string) => {
    if (value && value.length > max) return `Maximum ${max} characters allowed`;
    return '';
  },
  
  projectName: (value: string) => {
    if (!value?.trim()) return 'Project name is required';
    if (value.trim().length < 3) return 'Project name must be at least 3 characters';
    if (value.trim().length > 100) return 'Project name cannot exceed 100 characters';
    return '';
  },
  
  description: (value: string) => {
    if (value && value.length > 500) return 'Description cannot exceed 500 characters';
    return '';
  }
};

// Form validation hook
export const useFormValidation = <T extends Record<string, any>>(
  initialState: T,
  validationRules: Record<keyof T, (value: any, formData?: T) => string>
) => {
  const [values, setValues] = React.useState<T>(initialState);
  const [errors, setErrors] = React.useState<Record<keyof T, string>>({} as Record<keyof T, string>);
  const [touched, setTouched] = React.useState<Record<keyof T, boolean>>({} as Record<keyof T, boolean>);

  const validateField = (name: keyof T, value: any) => {
    const rule = validationRules[name];
    return rule ? rule(value, values) : '';
  };

  const handleChange = (name: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = (name: keyof T) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, values[name]);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const validateAll = () => {
    const newErrors = {} as Record<keyof T, string>;
    let isValid = true;

    Object.keys(validationRules).forEach(key => {
      const error = validateField(key as keyof T, values[key as keyof T]);
      newErrors[key as keyof T] = error;
      if (error) isValid = false;
    });

    setErrors(newErrors);
    setTouched(Object.keys(validationRules).reduce((acc, key) => {
      acc[key as keyof T] = true;
      return acc;
    }, {} as Record<keyof T, boolean>));

    return isValid;
  };

  const resetForm = () => {
    setValues(initialState);
    setErrors({} as Record<keyof T, string>);
    setTouched({} as Record<keyof T, boolean>);
  };

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    resetForm,
    setValues,
    isValid: Object.values(errors).every(error => !error)
  };
};

