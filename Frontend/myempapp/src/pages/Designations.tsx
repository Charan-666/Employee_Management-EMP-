import React, { useState } from 'react';
import DesignationForm from '../components/Designation/DesignationForm';
import type { Designation } from '../types/index';

import styled from 'styled-components';
import { useAppDispatch, useAppSelector } from '../hooks';
import { fetchDesignationsStart, deleteDesignationStart } from '../store/slices/designationSlice';
import { selectDesignations, selectDesignationLoading, selectDesignationError } from '../store/selectors/designationSelectors';
import { useEffect } from 'react';

const Container = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  margin: 0;
  color: #333;
`;

const AddButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
`;

const ActionButton = styled.button<{ variant?: 'edit' | 'delete' }>`
  background: ${props => props.variant === 'delete' ? '#dc3545' : '#28a745'};
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.25rem;
  cursor: pointer;
  margin-right: 0.5rem;
  font-size: 0.875rem;

  &:hover {
    opacity: 0.8;
  }
`;

const Table = styled.table`
  width: 100%;
  background: white;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
`;

const TableHeader = styled.thead`
  background: #f8f9fa;
`;

const TableRow = styled.tr`
  &:hover {
    background: #f8f9fa;
  }
`;

const TableHeaderCell = styled.th`
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #555;
`;

const TableCell = styled.td`
  padding: 1rem;
  border-top: 1px solid #e9ecef;
  color: #333;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  font-size: 1.1rem;
  color: #666;
`;

const ErrorMessage = styled.div`
  background: #fee;
  color: #c53030;
  padding: 1rem;
  border-radius: 0.5rem;
  border: 1px solid #fed7d7;
  margin-bottom: 1rem;
`;

const Designations: React.FC = () => {
  const dispatch = useAppDispatch();
  const designations = useAppSelector(selectDesignations);
  const loading = useAppSelector(selectDesignationLoading);
  const error = useAppSelector(selectDesignationError);
  
  const [showForm, setShowForm] = useState(false);
  const [editingDesignation, setEditingDesignation] = useState<Designation | undefined>();

  useEffect(() => {
    dispatch(fetchDesignationsStart());
  }, [dispatch]);

  const handleAdd = () => {
    setEditingDesignation(undefined);
    setShowForm(true);
  };

  const handleEdit = (designation: Designation) => {
    setEditingDesignation(designation);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this designation?')) {
      dispatch(deleteDesignationStart(id));
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingDesignation(undefined);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingDesignation(undefined);
    dispatch(fetchDesignationsStart());
  };

  if (showForm) {
    return (
      <DesignationForm
        designation={editingDesignation}
        onCancel={handleFormCancel}
        onSuccess={handleFormSuccess}
      />
    );
  }

  if (loading) {
    return (
      <Container>
        <LoadingSpinner>Loading designations...</LoadingSpinner>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Designations</Title>
        <AddButton onClick={handleAdd}>Add Designation</AddButton>
      </Header>
      
      {error && <ErrorMessage>{error}</ErrorMessage>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Title</TableHeaderCell>
            <TableHeaderCell>Responsibilities</TableHeaderCell>
            <TableHeaderCell>Managerial</TableHeaderCell>
            <TableHeaderCell>Actions</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <tbody>
          {designations.map((designation) => (
            <TableRow key={designation.designationId}>
              <TableCell>{designation.title}</TableCell>
              <TableCell>{designation.responsibilities}</TableCell>
              <TableCell>{designation.isManagerial ? 'Yes' : 'No'}</TableCell>
              <TableCell>
                <ActionButton 
                  variant="edit" 
                  onClick={() => handleEdit(designation)}
                >
                  Edit
                </ActionButton>
                <ActionButton 
                  variant="delete" 
                  onClick={() => handleDelete(designation.designationId)}
                >
                  Delete
                </ActionButton>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </Container>
  );
};

export default Designations;