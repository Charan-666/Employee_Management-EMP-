import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { 
  fetchDepartmentsStart, 
  deleteDepartmentStart,
  selectDepartment,
  clearDepartmentError 
} from '../../store/slices/departmentSlice';
import type { Department } from '../../types/index';

interface DepartmentListProps {
  onEdit: (department: Department) => void;
  onAdd: () => void;
}

const DepartmentList: React.FC<DepartmentListProps> = ({ onEdit, onAdd }) => {
  const dispatch = useAppDispatch();
  const departments = useAppSelector((state) => state.department.departments);
  const loading = useAppSelector((state) => state.department.loading);
  const error = useAppSelector((state) => state.department.error);

  useEffect(() => {
    dispatch(fetchDepartmentsStart());
    
    return () => {
      dispatch(clearDepartmentError());
    };
  }, [dispatch]);

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      dispatch(deleteDepartmentStart(id));
    }
  };

  const handleEdit = (department: Department) => {
    dispatch(selectDepartment(department));
    onEdit(department);
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px', fontSize: '1.1rem', color: '#666' }}>
          Loading departments...
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, color: '#333' }}>Departments</h1>
        <button 
          onClick={onAdd}
          style={{
            background: '#FFDE21',
            color: '#333',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          Add Department
        </button>
      </div>

      {error && (
        <div style={{
          background: '#fee',
          color: '#c53030',
          padding: '1rem',
          borderRadius: '0.5rem',
          border: '1px solid #fed7d7',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      <table style={{
        width: '100%',
        background: 'white',
        borderRadius: '1rem',
        overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <thead style={{ background: '#f8f9fa' }}>
          <tr>
            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#555' }}>Name</th>
            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#555' }}>Description</th>
            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#555' }}>Created Date</th>
            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#555' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {departments.map((department) => (
            <tr key={department.departmentId}>
              <td style={{ padding: '1rem', borderTop: '1px solid #e9ecef', color: '#333' }}>{department.name}</td>
              <td style={{ padding: '1rem', borderTop: '1px solid #e9ecef', color: '#333' }}>{department.description}</td>
              <td style={{ padding: '1rem', borderTop: '1px solid #e9ecef', color: '#333' }}>
                {new Date(department.createdDate).toLocaleDateString()}
              </td>
              <td style={{ padding: '1rem', borderTop: '1px solid #e9ecef', color: '#333' }}>
                <button 
                  onClick={() => handleEdit(department)}
                  style={{
                    background: '#28a745',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '0.25rem',
                    cursor: 'pointer',
                    marginRight: '0.5rem',
                    fontSize: '0.875rem'
                  }}
                >
                  Edit
                </button>
                <button 
                  onClick={() => handleDelete(department.departmentId)}
                  style={{
                    background: '#dc3545',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '0.25rem',
                    cursor: 'pointer',
                    fontSize: '0.875rem'
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DepartmentList;