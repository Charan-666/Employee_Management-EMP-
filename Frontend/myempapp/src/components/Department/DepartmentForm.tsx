import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { 
  createDepartment, 
  updateDepartment,
  clearDepartmentError 
} from '../../store/slices/departmentSlice';
import type { Department } from '../../types/index';
import { useFormValidation } from '../../utils/validation';



interface DepartmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  department?: Department | null;
}

const DepartmentForm: React.FC<DepartmentFormProps> = ({ 
  isOpen, 
  onClose, 
  department 
}) => {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.department.loading);
  const error = useAppSelector((state) => state.department.error);

  const initialFormData = {
    name: '',
    description: '',
  };

  const validationRules = {
    name: (value: string) => {
      if (!value.trim()) return 'Department name is required';
      if (value.length < 2) return 'Name must be at least 2 characters';
      if (value.length > 50) return 'Name must be less than 50 characters';
      return '';
    },
    description: (value: string) => {
      if (!value.trim()) return 'Description is required';
      if (value.length < 10) return 'Description must be at least 10 characters';
      return '';
    },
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
    if (department) {
      setValues({
        name: department.name,
        description: department.description,
      });
    } else {
      resetForm();
    }
  }, [department, setValues, resetForm]);

  useEffect(() => {
    return () => {
      dispatch(clearDepartmentError());
    };
  }, [dispatch]);



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateAll()) {
      return;
    }
    
    if (department) {
      // Update existing department
      dispatch(updateDepartment({ id: department.departmentId, data: formData }));
    } else {
      // Create new department
      dispatch(createDepartment(formData));
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div onClick={handleClose} style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '1rem',
        width: '100%',
        maxWidth: '500px',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem'
        }}>
          <h2 style={{ margin: 0, color: '#333' }}>{department ? 'Edit Department' : 'Add Department'}</h2>
          <button onClick={handleClose} style={{
            background: 'none',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            color: '#666'
          }}>&times;</button>
        </div>

        {error && <div style={{
          background: '#fee',
          color: '#c53030',
          padding: '0.75rem',
          borderRadius: '0.5rem',
          border: '1px solid #fed7d7',
          marginBottom: '1rem'
        }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <label htmlFor="name" style={{ fontWeight: 500, color: '#555' }}>Department Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              onBlur={() => handleBlur('name')}
              placeholder="Enter department name"
              required
              style={{
                padding: '0.75rem',
                border: `2px solid ${touched.name && errors.name ? '#dc3545' : '#e1e5e9'}`,
                borderRadius: '0.5rem',
                fontSize: '1rem',
                transition: 'border-color 0.2s'
              }}
            />
            {touched.name && errors.name && (
              <div style={{ color: '#dc3545', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {errors.name}
              </div>
            )}
          </div>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <label htmlFor="description" style={{ fontWeight: 500, color: '#555' }}>Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              onBlur={() => handleBlur('description')}
              placeholder="Enter department description"
              required
              style={{
                padding: '0.75rem',
                border: `2px solid ${touched.description && errors.description ? '#dc3545' : '#e1e5e9'}`,
                borderRadius: '0.5rem',
                fontSize: '1rem',
                minHeight: '100px',
                resize: 'vertical',
                transition: 'border-color 0.2s'
              }}
            />
            {touched.description && errors.description && (
              <div style={{ color: '#dc3545', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {errors.description}
              </div>
            )}
          </div>

          <div style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'flex-end',
            marginTop: '1rem'
          }}>
            <button type="button" onClick={handleClose} style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '0.5rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
              background: 'white',
              color: '#666',
              border: '2px solid #e1e5e9'
            }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '0.5rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              opacity: loading ? 0.6 : 1
            }}>
              {loading ? 'Saving...' : (department ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DepartmentForm;