import React, { useState } from 'react';
import DepartmentList from '../components/Department/DepartmentList';
import DepartmentForm from '../components/Department/DepartmentForm';
import type { Department } from '../types/index';

const Departments: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);

  const handleAdd = () => {
    setSelectedDepartment(null);
    setIsFormOpen(true);
  };

  const handleEdit = (department: Department) => {
    setSelectedDepartment(department);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedDepartment(null);
  };

  return (
    <>
      <DepartmentList onAdd={handleAdd} onEdit={handleEdit} />
      <DepartmentForm 
        isOpen={isFormOpen} 
        onClose={handleCloseForm} 
        department={selectedDepartment} 
      />
    </>
  );
};

export default Departments;