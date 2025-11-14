import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  TextField,
  Typography,
  IconButton,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  Fab,
} from '@mui/material';
import { Add, Edit, Delete, Person, Email, Business, Work, AttachMoney } from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../hooks';
import { fetchEmployees, updateEmployee, deleteEmployee } from '../store/slices/employeeSlice';
import { fetchDepartments } from '../store/slices/departmentSlice';
import { fetchDesignations } from '../store/slices/designationSlice';
import { toast } from 'react-toastify';
import { getEmployeeStatusText, getStatusColor } from '../utils/statusUtils';
import { useFormValidation, validators } from '../utils/validation';

const Employees: React.FC = () => {
  const dispatch = useAppDispatch();
  const { employees, loading } = useAppSelector((state) => state.employee);
  const { departments } = useAppSelector((state) => state.department);
  const { designations } = useAppSelector((state) => state.designation);
  const { user } = useAppSelector((state) => state.auth);
  
  const [open, setOpen] = useState(false);

  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  
  const initialFormData = {
    firstName: '',
    lastName: '',
    email: '',
    departmentId: '',
    designationId: '',
    managerId: '',
    dateOfJoining: '',
    baseSalary: '',
  };

  const validationRules = {
    firstName: validators.name,
    lastName: validators.name,
    email: validators.email,
    departmentId: validators.select,
    designationId: validators.select,
    managerId: (value: string) => '', // Optional field
    dateOfJoining: validators.pastDate,
    baseSalary: validators.salary,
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
    dispatch(fetchEmployees());
    dispatch(fetchDepartments());
    dispatch(fetchDesignations());
  }, [dispatch]);

  const handleSubmit = async () => {
    if (!validateAll()) {
      toast.error('Please fix all validation errors');
      return;
    }

    try {
      const employeeData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        departmentId: parseInt(formData.departmentId),
        designationId: parseInt(formData.designationId),
        managerId: formData.managerId ? parseInt(formData.managerId) : undefined,
        dateOfJoining: formData.dateOfJoining,
        baseSalary: parseFloat(formData.baseSalary),
      };
      
      if (selectedEmployee) {
        await dispatch(updateEmployee({ id: selectedEmployee.employeeId, data: employeeData })).unwrap();
        toast.success('Employee updated successfully');
      } else {
        toast.error('Creating new employees is not available');
        return;
      }
      handleClose();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await dispatch(deleteEmployee(id)).unwrap();
        toast.success('Employee deleted successfully');
      } catch (error) {
        toast.error('Failed to delete employee');
      }
    }
  };



  const handleClose = () => {
    setOpen(false);
    setSelectedEmployee(null);
    resetForm();
  };

  const handleEdit = (employee: any) => {
    setSelectedEmployee(employee);
    setValues({
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      departmentId: employee.departmentId.toString(),
      designationId: employee.designationId.toString(),
      managerId: employee.managerId?.toString() || '',
      dateOfJoining: employee.dateOfJoining ? new Date(employee.dateOfJoining).toISOString().split('T')[0] : '',
      baseSalary: employee.baseSalary?.toString() || '',
    });
    setOpen(true);
  };

  const canManageEmployees = user?.role === 'Admin' || user?.role === 'HR';

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#B8860B', mb: 1 }}>
          Employee Management 👥
        </Typography>
        <Typography variant="h6" color="textSecondary">
          Manage your organization's workforce
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {employees.map((employee) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={employee.employeeId}>
            <Card sx={{
              height: '100%',
              background: 'linear-gradient(135deg, #FFDE2115 0%, #FFDE2105 100%)',
              border: '1px solid #FFDE2130',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(255, 222, 33, 0.2)'
              }
            }}>
              <CardContent>
                <Box display="flex" justifyContent="flex-start" alignItems="flex-start" mb={2}>
                  <Avatar sx={{ bgcolor: '#FFDE21', color: '#B8860B', width: 48, height: 48 }}>
                    <Person />
                  </Avatar>
                </Box>
                
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: '#B8860B' }}>
                  {employee.firstName} {employee.lastName}
                </Typography>
                
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Email sx={{ fontSize: 16, color: '#666' }} />
                  <Typography variant="body2" color="textSecondary">
                    {employee.email}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Business sx={{ fontSize: 16, color: '#666' }} />
                  <Typography variant="body2" color="textSecondary">
                    Dept: {departments.find(d => d.departmentId === employee.departmentId)?.name || 'N/A'}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <Work sx={{ fontSize: 16, color: '#666' }} />
                  <Typography variant="body2" color="textSecondary">
                    Role: {designations.find(d => d.designationId === employee.designationId)?.title || 'N/A'}
                  </Typography>
                </Box>
                
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Chip 
                    label={getEmployeeStatusText(employee.status)} 
                    color={getStatusColor(getEmployeeStatusText(employee.status))}
                    size="small"
                  />
                  <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#B8860B' }}>
                    ₹{employee.baseSalary?.toLocaleString()}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>



      {/* Employee Form Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>{selectedEmployee ? 'Edit Employee' : 'Add Employee'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="First Name"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                onBlur={() => handleBlur('firstName')}
                error={touched.firstName && !!errors.firstName}
                helperText={touched.firstName && errors.firstName}
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Last Name"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                onBlur={() => handleBlur('lastName')}
                error={touched.lastName && !!errors.lastName}
                helperText={touched.lastName && errors.lastName}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                error={touched.email && !!errors.email}
                helperText={touched.email && errors.email}
                required
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth error={touched.departmentId && !!errors.departmentId}>
                <InputLabel>Department *</InputLabel>
                <Select
                  value={formData.departmentId}
                  onChange={(e) => handleChange('departmentId', e.target.value)}
                  onBlur={() => handleBlur('departmentId')}
                  label="Department *"
                >
                  {departments.map((dept) => (
                    <MenuItem key={dept.departmentId} value={dept.departmentId.toString()}>
                      {dept.name}
                    </MenuItem>
                  ))}
                </Select>
                {touched.departmentId && errors.departmentId && (
                  <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                    {errors.departmentId}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth error={touched.designationId && !!errors.designationId}>
                <InputLabel>Designation *</InputLabel>
                <Select
                  value={formData.designationId}
                  onChange={(e) => handleChange('designationId', e.target.value)}
                  onBlur={() => handleBlur('designationId')}
                  label="Designation *"
                >
                  {designations.map((desig) => (
                    <MenuItem key={desig.designationId} value={desig.designationId.toString()}>
                      {desig.title}
                    </MenuItem>
                  ))}
                </Select>
                {touched.designationId && errors.designationId && (
                  <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                    {errors.designationId}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Manager ID (Optional)"
                type="number"
                value={formData.managerId}
                onChange={(e) => handleChange('managerId', e.target.value)}
                onBlur={() => handleBlur('managerId')}
                error={touched.managerId && !!errors.managerId}
                helperText={touched.managerId && errors.managerId}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Date of Joining"
                type="date"
                value={formData.dateOfJoining}
                onChange={(e) => handleChange('dateOfJoining', e.target.value)}
                onBlur={() => handleBlur('dateOfJoining')}
                error={touched.dateOfJoining && !!errors.dateOfJoining}
                helperText={touched.dateOfJoining && errors.dateOfJoining}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Base Salary (₹)"
                type="number"
                value={formData.baseSalary}
                onChange={(e) => handleChange('baseSalary', e.target.value)}
                onBlur={() => handleBlur('baseSalary')}
                error={touched.baseSalary && !!errors.baseSalary}
                helperText={touched.baseSalary && errors.baseSalary}
                required
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {selectedEmployee ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>


    </Box>
  );
};

export default Employees;