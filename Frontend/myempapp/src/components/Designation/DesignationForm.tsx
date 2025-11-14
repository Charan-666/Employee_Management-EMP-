import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { 
  createDesignation, 
  updateDesignation,
  clearDesignationError 
} from '../../store/slices/designationSlice';
import type { Designation } from '../../types/index';
import { useFormValidation } from '../../utils/validation';



interface DesignationFormProps {
  designation?: Designation;
  onCancel: () => void;
}

const DesignationForm: React.FC<DesignationFormProps> = ({ designation, onCancel }) => {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.designation.loading);
  const error = useAppSelector((state) => state.designation.error);

  const initialFormData = {
    title: '',
    responsibilities: '',
    isManagerial: false
  };

  const validationRules = {
    title: (value: string) => {
      if (!value.trim()) return 'Title is required';
      if (value.length < 2) return 'Title must be at least 2 characters';
      if (value.length > 50) return 'Title must be less than 50 characters';
      return '';
    },
    responsibilities: (value: string) => {
      if (!value.trim()) return 'Responsibilities are required';
      if (value.length < 10) return 'Responsibilities must be at least 10 characters';
      return '';
    },
    isManagerial: () => '', // No validation needed for boolean
  };

  const {
    values: formData,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    resetForm,
    setValues
  } = useFormValidation(initialFormData, validationRules);

  useEffect(() => {
    if (designation) {
      setValues({
        title: designation.title,
        responsibilities: designation.responsibilities,
        isManagerial: designation.isManagerial
      });
    } else {
      resetForm();
    }
    
    return () => {
      dispatch(clearDesignationError());
    };
  }, [designation, dispatch, setValues, resetForm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateAll()) {
      return;
    }
    
    if (designation) {
      dispatch(updateDesignation({ 
        id: designation.designationId, 
        data: formData 
      }));
    } else {
      dispatch(createDesignation(formData));
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const newValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    handleChange(name as keyof typeof formData, newValue);
  };

  return (
    <div style={{
      maxWidth: '600px',
      margin: '2rem auto',
      padding: '2rem',
      background: 'white',
      borderRadius: '1rem',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
    }}>
      <h2 style={{
        margin: '0 0 2rem 0',
        color: '#333'
      }}>{designation ? 'Edit Designation' : 'Add New Designation'}</h2>
      
      {error && <div style={{
        background: '#fee',
        color: '#c53030',
        padding: '1rem',
        borderRadius: '0.5rem',
        border: '1px solid #fed7d7',
        marginBottom: '1rem'
      }}>{error}</div>}
      
      <form onSubmit={handleSubmit} style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column'
        }}>
          <label htmlFor="title" style={{
            marginBottom: '0.5rem',
            fontWeight: 500,
            color: '#555'
          }}>Title *</label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleInputChange}
            onBlur={() => handleBlur('title')}
            required
            style={{
              padding: '0.75rem',
              border: `1px solid ${touched.title && errors.title ? '#dc3545' : '#ddd'}`,
              borderRadius: '0.5rem',
              fontSize: '1rem'
            }}
          />
          {touched.title && errors.title && (
            <div style={{ color: '#dc3545', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              {errors.title}
            </div>
          )}
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column'
        }}>
          <label htmlFor="responsibilities" style={{
            marginBottom: '0.5rem',
            fontWeight: 500,
            color: '#555'
          }}>Responsibilities *</label>
          <textarea
            id="responsibilities"
            name="responsibilities"
            value={formData.responsibilities}
            onChange={handleInputChange}
            onBlur={() => handleBlur('responsibilities')}
            required
            style={{
              padding: '0.75rem',
              border: `1px solid ${touched.responsibilities && errors.responsibilities ? '#dc3545' : '#ddd'}`,
              borderRadius: '0.5rem',
              fontSize: '1rem',
              minHeight: '100px',
              resize: 'vertical'
            }}
          />
          {touched.responsibilities && errors.responsibilities && (
            <div style={{ color: '#dc3545', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              {errors.responsibilities}
            </div>
          )}
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <input
              id="isManagerial"
              name="isManagerial"
              type="checkbox"
              checked={formData.isManagerial}
              onChange={handleInputChange}
              style={{
                width: '1.2rem',
                height: '1.2rem'
              }}
            />
            <label htmlFor="isManagerial" style={{
              marginBottom: '0.5rem',
              fontWeight: 500,
              color: '#555'
            }}>Managerial Position</label>
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: '1rem',
          justifyContent: 'flex-end'
        }}>
          <button type="button" onClick={onCancel} style={{
            padding: '0.75rem 1.5rem',
            border: '1px solid #ddd',
            borderRadius: '0.5rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s',
            background: '#f8f9fa',
            color: '#666'
          }}>
            Cancel
          </button>
          <button type="submit" disabled={loading} style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            borderRadius: '0.5rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            opacity: loading ? 0.6 : 1
          }}>
            {loading ? 'Saving...' : (designation ? 'Update' : 'Create')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DesignationForm;