import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  Avatar,
  Fab,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Business,
  Work,
  Add,
  Edit,
  Delete,
  People,
  Assignment,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../hooks';
import { fetchDepartments, createDepartment, updateDepartment, deleteDepartment } from '../store/slices/departmentSlice';
import { fetchDesignations, createDesignation, updateDesignation, deleteDesignation } from '../store/slices/designationSlice';
import { fetchEmployees } from '../store/slices/employeeSlice';
import { toast } from 'react-toastify';

const Organization: React.FC = () => {
  const dispatch = useAppDispatch();
  const { departments, loading: deptLoading } = useAppSelector((state) => state.department);
  const { designations, loading: desigLoading } = useAppSelector((state) => state.designation);
  const { employees } = useAppSelector((state) => state.employee);
  
  const [tabValue, setTabValue] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });

  useEffect(() => {
    dispatch(fetchDepartments());
    dispatch(fetchDesignations());
    dispatch(fetchEmployees());
  }, [dispatch]);

  const handleCreate = () => {
    setEditMode(false);
    setSelectedItem(null);
    setFormData({ name: '', description: '' });
    setDialogOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditMode(true);
    setSelectedItem(item);
    setFormData({ 
      name: tabValue === 0 ? (item.name || item.departmentName) : (item.title || item.designationName), 
      description: item.description || item.responsibilities || '' 
    });
    setDialogOpen(true);
  };

  const handleDelete = async (item: any) => {
    if (window.confirm(`Are you sure you want to delete this ${tabValue === 0 ? 'department' : 'designation'}?`)) {
      try {
        if (tabValue === 0) {
          await dispatch(deleteDepartment(item.departmentId)).unwrap();
          toast.success('Department deleted successfully');
        } else {
          await dispatch(deleteDesignation(item.designationId)).unwrap();
          toast.success('Designation deleted successfully');
        }
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete');
      }
    }
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }

    try {
      if (tabValue === 0) {
        if (editMode) {
          await dispatch(updateDepartment({ 
            id: selectedItem.departmentId, 
            data: { name: formData.name.trim(), description: formData.description.trim() || null }
          })).unwrap();
          toast.success('Department updated successfully');
        } else {
          await dispatch(createDepartment({ 
            name: formData.name.trim(), 
            description: formData.description.trim() || null 
          })).unwrap();
          toast.success('Department created successfully');
        }
      } else {
        if (editMode) {
          await dispatch(updateDesignation({ 
            id: selectedItem.designationId, 
            data: { title: formData.name.trim(), responsibilities: formData.description.trim() || null, isManagerial: false }
          })).unwrap();
          toast.success('Designation updated successfully');
        } else {
          await dispatch(createDesignation({ 
            title: formData.name.trim(), 
            responsibilities: formData.description.trim() || null, 
            isManagerial: false 
          })).unwrap();
          toast.success('Designation created successfully');
        }
      }
      setDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Operation failed');
    }
  };

  const OrganizationCard = ({ item, type }: { item: any; type: 'department' | 'designation' }) => {
    const name = type === 'department' ? (item.name || item.departmentName) : (item.title || item.designationName);
    const id = type === 'department' ? item.departmentId : item.designationId;
    const employeeCount = type === 'department' 
      ? employees.filter(emp => emp.departmentId === item.departmentId).length
      : employees.filter(emp => emp.designationId === item.designationId).length;
    
    return (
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
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <Avatar sx={{ bgcolor: '#FFDE21', color: '#B8860B', width: 48, height: 48 }}>
              {type === 'department' ? <Business /> : <Work />}
            </Avatar>
            <Box>
              <IconButton size="small" onClick={() => handleEdit(item)} sx={{ color: '#B8860B' }}>
                <Edit />
              </IconButton>
              <IconButton size="small" onClick={() => handleDelete(item)} sx={{ color: '#d32f2f' }}>
                <Delete />
              </IconButton>
            </Box>
          </Box>
          
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: '#B8860B' }}>
            {name}
          </Typography>
          
          {(item.description || item.responsibilities) && (
            <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
              {item.description || item.responsibilities}
            </Typography>
          )}
          
          <Box display="flex" alignItems="center" gap={1}>
            <People sx={{ fontSize: 16, color: '#666' }} />
            <Chip 
              label={`${employeeCount} employees`} 
              size="small" 
              sx={{ bgcolor: '#FFDE2120', color: '#B8860B' }}
            />
          </Box>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#B8860B', mb: 1 }}>
          Organization Management 🏢
        </Typography>
        <Typography variant="h6" color="textSecondary">
          Manage departments and designations across your organization
        </Typography>
      </Box>

      <Tabs 
        value={tabValue} 
        onChange={(_, newValue) => setTabValue(newValue)} 
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab 
          label="Departments" 
          icon={<Business />} 
          iconPosition="start"
          sx={{ textTransform: 'none', fontWeight: 'bold' }}
        />
        <Tab 
          label="Designations" 
          icon={<Assignment />} 
          iconPosition="start"
          sx={{ textTransform: 'none', fontWeight: 'bold' }}
        />
      </Tabs>

      <Grid container spacing={3}>
        {tabValue === 0 ? (
          departments.map((dept) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={dept.departmentId}>
              <OrganizationCard item={dept} type="department" />
            </Grid>
          ))
        ) : (
          designations.map((desig) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={desig.designationId}>
              <OrganizationCard item={desig} type="designation" />
            </Grid>
          ))
        )}
      </Grid>

      <Fab
        aria-label="add"
        sx={{ 
          position: 'fixed', 
          bottom: 24, 
          right: 24,
          bgcolor: '#FFDE21',
          color: '#B8860B',
          '&:hover': { bgcolor: '#B8860B', color: '#FFDE21' }
        }}
        onClick={handleCreate}
      >
        <Add />
      </Fab>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editMode ? 'Edit' : 'Create'} {tabValue === 0 ? 'Department' : 'Designation'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            sx={{ mt: 2, mb: 2 }}
            required
          />
          <TextField
            fullWidth
            label={tabValue === 0 ? "Description" : "Responsibilities"}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            multiline
            rows={3}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained" 
            disabled={deptLoading || desigLoading}
          >
            {editMode ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Organization;