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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Tabs,
  Tab,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import { Add, PersonAdd, Edit, Delete, Group, PersonRemove } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { useAppSelector, useAppDispatch } from '../hooks';
import { 
  fetchProjects, 
  fetchEmployeeProjects, 
  createProject, 
  updateProject,
  deleteProject,
  updateProjectStatus,
  assignEmployeeToProject, 
  releaseEmployeeFromProject 
} from '../store/slices/projectSlice';
import { fetchEmployees } from '../store/slices/employeeSlice';
import { fetchDepartments } from '../store/slices/departmentSlice';
import { fetchDesignations } from '../store/slices/designationSlice';
import { toast } from 'react-toastify';
import { getProjectStatusText, getStatusColor } from '../utils/statusUtils';
import { useFormValidation, validators } from '../utils/validation';

const Projects: React.FC = () => {
  const dispatch = useAppDispatch();
  const { projects, employeeProjects, loading } = useAppSelector((state) => state.project);
  const { employees } = useAppSelector((state) => state.employee);
  const { departments } = useAppSelector((state) => state.department);
  const { designations } = useAppSelector((state) => state.designation);
  const { user } = useAppSelector((state) => state.auth);
  
  const [tabValue, setTabValue] = useState(0);
  const [projectOpen, setProjectOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  // Project form validation
  const initialProjectData = {
    name: '',
    startDate: dayjs(),
    endDate: null as dayjs.Dayjs | null,
  };

  const projectValidationRules = {
    name: validators.projectName,
    startDate: (value: dayjs.Dayjs) => !value ? 'Start date is required' : '',
    endDate: (value: dayjs.Dayjs | null, formData: any) => {
      if (value && formData?.startDate && value.isBefore(formData.startDate)) {
        return 'End date cannot be before start date';
      }
      return '';
    },
  };

  const {
    values: projectData,
    errors: projectErrors,
    touched: projectTouched,
    handleChange: handleProjectChange,
    handleBlur: handleProjectBlur,
    validateAll: validateProjectForm,
    resetForm: resetProjectForm,
    setValues: setProjectValues
  } = useFormValidation(initialProjectData, projectValidationRules);

  // Assignment form validation
  const initialAssignData = {
    projectId: '',
    employeeId: '',
    roleOnProject: '',
  };

  const assignValidationRules = {
    projectId: validators.select,
    employeeId: validators.select,
    roleOnProject: (value: string) => {
      if (!value?.trim()) return 'Role on project is required';
      if (value.length > 100) return 'Role must be 100 characters or less';
      return '';
    },
  };

  const {
    values: assignData,
    errors: assignErrors,
    touched: assignTouched,
    handleChange: handleAssignChange,
    handleBlur: handleAssignBlur,
    validateAll: validateAssignForm,
    resetForm: resetAssignForm
  } = useFormValidation(initialAssignData, assignValidationRules);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [designationFilter, setDesignationFilter] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [teamManageOpen, setTeamManageOpen] = useState(false);
  const [selectedProjectForTeam, setSelectedProjectForTeam] = useState<any>(null);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchEmployees());
    dispatch(fetchDepartments());
    dispatch(fetchDesignations());
    if (user?.employeeId) {
      dispatch(fetchEmployeeProjects(user.employeeId));
    }
  }, [dispatch, user?.employeeId]);



  const handleCreateProject = async () => {
    if (!validateProjectForm()) {
      toast.error('Please fix all validation errors');
      return;
    }

    try {
      if (selectedProject) {
        // Update existing project
        await dispatch(updateProject({
          id: selectedProject.projectId,
          data: {
            name: projectData.name,
            startDate: projectData.startDate.format('YYYY-MM-DD'),
            endDate: projectData.endDate ? projectData.endDate.format('YYYY-MM-DD') : undefined,
          }
        })).unwrap();
        toast.success('Project updated successfully');
      } else {
        // Create new project
        await dispatch(createProject({
          name: projectData.name,
          startDate: projectData.startDate.format('YYYY-MM-DD'),
          endDate: projectData.endDate ? projectData.endDate.format('YYYY-MM-DD') : undefined,
        })).unwrap();
        toast.success('Project created successfully');
      }
      setProjectOpen(false);
      setSelectedProject(null);
      resetProjectForm();
      dispatch(fetchProjects());
    } catch (error) {
      toast.error(selectedProject ? 'Failed to update project' : 'Failed to create project');
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    try {
      await dispatch(deleteProject(projectId)).unwrap();
      toast.success('Project deleted successfully');
      dispatch(fetchProjects());
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  const handleAssignEmployee = async () => {
    if (!validateAssignForm()) {
      toast.error('Please fix all validation errors');
      return;
    }
    
    try {
      const assignmentData = {
        projectId: parseInt(assignData.projectId),
        employeeId: parseInt(assignData.employeeId),
        roleOnProject: assignData.roleOnProject.trim(),
      };
      console.log('Assigning employee with data:', assignmentData);
      console.log('Current user employeeId:', user?.employeeId);
      const selectedProject = projects.find(p => p.projectId === assignmentData.projectId);
      console.log('Project manager ID:', selectedProject?.projectManagerId);
      console.log('Project team members:', selectedProject?.teamMembers);
      const isAlreadyAssigned = selectedProject?.teamMembers?.some(tm => 
        tm.employeeId === assignmentData.employeeId && tm.isActive
      );
      console.log('Employee already assigned?', isAlreadyAssigned);
      
      if (isAlreadyAssigned) {
        toast.error('Employee is already assigned to this project');
        return;
      }
      
      // Check if employee exists
      const selectedEmployee = employees.find(emp => emp.employeeId === assignmentData.employeeId);
      console.log('Selected employee:', selectedEmployee);
      if (!selectedEmployee) {
        toast.error('Selected employee not found');
        return;
      }
      
      await dispatch(assignEmployeeToProject(assignmentData)).unwrap();
      toast.success('Employee assigned to project successfully');
      setAssignOpen(false);
      resetAssignForm();
      setEmployeeSearch('');
      setDepartmentFilter('');
      setDesignationFilter('');
      dispatch(fetchProjects());
      if (user?.employeeId) {
        dispatch(fetchEmployeeProjects(user.employeeId));
      }
    } catch (error: any) {



      const errorMessage = error.response?.data?.message || error?.message || 'Failed to assign employee to project';
      toast.error(errorMessage);
    }
  };



  const handleLeaveProject = async (projectId: number) => {
    try {
      if (user?.employeeId) {
        await dispatch(releaseEmployeeFromProject({ projectId, employeeId: user.employeeId })).unwrap();
        toast.success('You have left the project successfully');
        dispatch(fetchEmployeeProjects(user.employeeId));
      }
    } catch (error) {
      toast.error('Failed to leave project');
    }
  };

  const handleReleaseTeamMember = async (projectId: number, employeeId: number, employeeName: string) => {
    try {
      await dispatch(releaseEmployeeFromProject({ projectId, employeeId })).unwrap();
      toast.success(`${employeeName} has been released from the project`);
      dispatch(fetchProjects());
      // Refresh team data
      const updatedProject = projects.find(p => p.projectId === projectId);
      if (updatedProject) {
        setSelectedProjectForTeam(updatedProject);
      }
    } catch (error) {
      toast.error('Failed to release team member');
    }
  };

  const canManageProjects = user?.role === 'Admin' || user?.role === 'HR' || user?.role === 'Manager';

  const handleStatusUpdate = async (projectId: number, newStatus: string | number) => {
    try {
      await dispatch(updateProjectStatus({ projectId, status: Number(newStatus) })).unwrap();
      toast.success('Project status updated successfully');
      dispatch(fetchProjects());
      if (user?.employeeId) {
        dispatch(fetchEmployeeProjects(user.employeeId));
      }
    } catch (error) {
      toast.error('Failed to update project status');
    }
  };

  const getStatusValue = (status: string | number): number => {
    if (typeof status === 'number') return status;
    const statusMap: { [key: string]: number } = {
      'Planning': 0,
      'Active': 1,
      'OnHold': 2,
      'Completed': 3,
      'Cancelled': 4
    };
    return statusMap[status] ?? 0;
  };

  const filteredEmployees = employees.filter(employee => {
    // Only show active employees (exclude terminated)
    const isActive = employee.status === 'Active';
    
    // Search filter - case insensitive
    const searchTerm = employeeSearch.toLowerCase().trim();
    const fullName = `${employee.firstName || ''} ${employee.lastName || ''}`.toLowerCase();
    const email = (employee.email || '').toLowerCase();
    const matchesSearch = searchTerm === '' || 
      fullName.includes(searchTerm) || 
      email.includes(searchTerm);
    
    // Department filter - convert both to string for comparison
    const matchesDepartment = departmentFilter === '' || 
      employee.departmentId?.toString() === departmentFilter.toString();
    
    // Designation filter - convert both to string for comparison
    const matchesDesignation = designationFilter === '' || 
      employee.designationId?.toString() === designationFilter.toString();
    
    return isActive && matchesSearch && matchesDepartment && matchesDesignation;
  });

  // Debug effect to log data
  useEffect(() => {
    console.log('Current user:', user);
    console.log('Projects you can manage:', projects.filter(p => p.projectManagerId === user?.employeeId));
    console.log('All projects:', projects);
  }, [projects, user]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ minHeight: '100vh', background: 'white', p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" sx={{ color: 'black', fontWeight: 'bold' }}>📋 Project Management</Typography>
          {canManageProjects && (
            <Box>
              <Button
                variant="outlined"
                startIcon={<PersonAdd />}
                onClick={() => {
                  setEmployeeSearch('');
                  setDepartmentFilter('');
                  setDesignationFilter('');
                  setAssignOpen(true);
                }}
                sx={{ 
                  mr: 1,
                  borderColor: '#FFDE21',
                  color: 'black',
                  '&:hover': { borderColor: '#B8860B', backgroundColor: 'rgba(255, 222, 33, 0.1)' }
                }}
              >
                Assign Employee
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setProjectOpen(true)}
                sx={{
                  backgroundColor: '#FFDE21',
                  color: 'black',
                  '&:hover': { backgroundColor: '#B8860B' }
                }}
              >
                Create Project
              </Button>
            </Box>
          )}
        </Box>

        <Tabs 
          value={tabValue} 
          onChange={(e, newValue) => setTabValue(newValue)} 
          sx={{ 
            mb: 3,
            '& .MuiTab-root': { color: 'black' },
            '& .Mui-selected': { color: '#B8860B !important' },
            '& .MuiTabs-indicator': { backgroundColor: '#FFDE21' }
          }}
        >
          <Tab label="All Projects" />
          <Tab label="My Projects" />
        </Tabs>

        {tabValue === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ color: '#B8860B', fontWeight: 'bold', mb: 3 }}>
              📋 All Projects
            </Typography>
            <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
              {projects.map((project) => (
                <Grid item xs={12} sm={6} md={4} lg={3} xl={2} key={project.projectId}>
                  <Card sx={{
                    height: '100%',
                    minHeight: { xs: '200px', sm: '220px', md: '240px' },
                    background: 'linear-gradient(135deg, #FFDE2115 0%, #FFDE2105 100%)',
                    border: '1px solid #FFDE2130',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: { xs: 'none', sm: 'translateY(-4px)' },
                      boxShadow: '0 8px 25px rgba(255, 222, 33, 0.2)'
                    }
                  }}>
                    <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                      <Box 
                        display="flex" 
                        justifyContent="space-between" 
                        alignItems="flex-start" 
                        mb={{ xs: 1, sm: 2 }}
                        flexDirection={{ xs: 'column', sm: 'row' }}
                      >
                        <Typography 
                          variant="h6" 
                          sx={{ 
                            fontWeight: 'bold', 
                            color: '#B8860B',
                            fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                            mb: { xs: 1, sm: 0 }
                          }}
                        >
                          {project.name}
                        </Typography>
                        {canManageProjects && (
                          <Box>
                            <IconButton size="small" onClick={() => {
                              handleAssignChange('projectId', project.projectId.toString());
                              setEmployeeSearch('');
                              setDepartmentFilter('');
                              setDesignationFilter('');
                              setAssignOpen(true);
                            }} sx={{ color: '#B8860B' }} title="Assign Employee">
                              <PersonAdd />
                            </IconButton>
                            <IconButton size="small" onClick={() => {
                              setSelectedProjectForTeam(project);
                              setTeamManageOpen(true);
                            }} sx={{ color: '#B8860B' }} title="Manage Team">
                              <Group />
                            </IconButton>
                            {(user?.role === 'Admin' || user?.role === 'Manager') && (
                              <>
                                <IconButton size="small" onClick={() => {
                                  setSelectedProject(project);
                                  setProjectValues({
                                    name: project.name,
                                    startDate: dayjs(project.startDate),
                                    endDate: project.endDate ? dayjs(project.endDate) : null,
                                  });
                                  setProjectOpen(true);
                                }} sx={{ color: '#B8860B' }}>
                                  <Edit />
                                </IconButton>
                                <IconButton size="small" onClick={() => {
                                  if (window.confirm('Are you sure you want to delete this project?')) {
                                    handleDeleteProject(project.projectId);
                                  }
                                }} sx={{ color: '#d32f2f' }}>
                                  <Delete />
                                </IconButton>
                              </>
                            )}
                          </Box>
                        )}
                      </Box>
                      
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                        📅 Start: {dayjs(project.startDate).format('DD/MM/YYYY')}
                      </Typography>
                      
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                        🏁 End: {project.endDate ? dayjs(project.endDate).format('DD/MM/YYYY') : 'TBD'}
                      </Typography>
                      
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        👤 Manager: {project.projectManagerName || 'Not Assigned'}
                      </Typography>
                      
                      {project.projectManagerId === user?.employeeId && canManageProjects ? (
                        <TextField
                          select
                          size="small"
                          fullWidth
                          value={getStatusValue(project.status)}
                          onChange={(e) => handleStatusUpdate(project.projectId, e.target.value)}
                          label="Status"
                        >
                          <MenuItem value={0}>Planning</MenuItem>
                          <MenuItem value={1}>Active</MenuItem>
                          <MenuItem value={2}>On Hold</MenuItem>
                          <MenuItem value={3}>Completed</MenuItem>
                          <MenuItem value={4}>Cancelled</MenuItem>
                        </TextField>
                      ) : (
                        <Chip 
                          label={project.statusText || project.status}
                          color={getStatusColor(project.statusText || String(project.status))}
                          size="small"
                          sx={{ width: '100%' }}
                        />
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {tabValue === 1 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ color: '#B8860B', fontWeight: 'bold', mb: 3 }}>
              👤 My Projects
            </Typography>
            {employeeProjects.length === 0 ? (
              <Card sx={{
                background: 'linear-gradient(135deg, #FFDE2115 0%, #FFDE2105 100%)',
                border: '1px solid #FFDE2130',
                textAlign: 'center',
                py: 6
              }}>
                <CardContent>
                  <Typography variant="h6" color="text.secondary">
                    📋 No projects assigned to you yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Projects will appear here once you are assigned to them by a manager
                  </Typography>
                </CardContent>
              </Card>
            ) : (
              <Grid container spacing={3}>
                {employeeProjects.map((project) => {
                  const isProjectManager = project.projectManagerId === user?.employeeId;
                  const myTeamMember = project.teamMembers?.find(tm => tm.employeeId === user?.employeeId && tm.isActive);
                  const myRole = isProjectManager ? "Project Manager" : (myTeamMember?.roleOnProject || "Member");
                  
                  return (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={project.projectId}>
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
                          <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#B8860B', mb: 2 }}>
                            {project.name}
                          </Typography>
                          
                          <Box sx={{ mb: 2 }}>
                            <Chip 
                              label={myRole}
                              variant="outlined"
                              size="small"
                              sx={{ backgroundColor: isProjectManager ? '#4caf50' : '#FFDE21', color: 'black', mb: 1 }}
                            />
                          </Box>
                          
                          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                            📅 Start: {dayjs(project.startDate).format('DD/MM/YYYY')}
                          </Typography>
                          
                          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                            🏁 End: {project.endDate ? dayjs(project.endDate).format('DD/MM/YYYY') : 'TBD'}
                          </Typography>
                          
                          <Chip 
                            label={project.statusText || getProjectStatusText(project.status)}
                            color={getStatusColor(project.statusText || getProjectStatusText(project.status))}
                            size="small"
                            sx={{ width: '100%', mb: 2 }}
                          />
                          
                          {isProjectManager && (user?.role === 'Admin' || user?.role === 'Manager') && (
                            <TextField
                              select
                              size="small"
                              fullWidth
                              value={getStatusValue(project.status)}
                              onChange={(e) => handleStatusUpdate(project.projectId, e.target.value)}
                              label="Update Status"
                            >
                              <MenuItem value={0}>Planning</MenuItem>
                              <MenuItem value={1}>Active</MenuItem>
                              <MenuItem value={2}>On Hold</MenuItem>
                              <MenuItem value={3}>Completed</MenuItem>
                              <MenuItem value={4}>Cancelled</MenuItem>
                            </TextField>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Box>
        )}

        {/* Create Project Dialog */}
        <Dialog open={projectOpen} onClose={() => {
          setProjectOpen(false);
          setSelectedProject(null);
          resetProjectForm();
        }} maxWidth="md" fullWidth>
          <DialogTitle>{selectedProject ? 'Edit Project' : 'Create New Project'}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="📝 Project Name"
                  value={projectData.name}
                  onChange={(e) => handleProjectChange('name', e.target.value)}
                  onBlur={() => handleProjectBlur('name')}
                  error={projectTouched.name && !!projectErrors.name}
                  helperText={projectTouched.name && projectErrors.name}
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                      borderRadius: '10px'
                    }
                  }}
                />
              </Grid>

              <Grid item xs={6}>
                <DatePicker
                  label="Start Date *"
                  value={projectData.startDate}
                  onChange={(date) => handleProjectChange('startDate', date || dayjs())}
                  onClose={() => handleProjectBlur('startDate')}
                  slotProps={{ 
                    textField: { 
                      fullWidth: true,
                      error: projectTouched.startDate && !!projectErrors.startDate,
                      helperText: projectTouched.startDate && projectErrors.startDate
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={6}>
                <DatePicker
                  label="End Date (Optional)"
                  value={projectData.endDate}
                  onChange={(date) => handleProjectChange('endDate', date)}
                  onClose={() => handleProjectBlur('endDate')}
                  slotProps={{ 
                    textField: { 
                      fullWidth: true,
                      error: projectTouched.endDate && !!projectErrors.endDate,
                      helperText: projectTouched.endDate && projectErrors.endDate
                    } 
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => {
              setProjectOpen(false);
              setSelectedProject(null);
              resetProjectForm();
            }} sx={{ color: 'black' }}>Cancel</Button>
            <Button 
              onClick={handleCreateProject} 
              variant="contained"
              sx={{
                backgroundColor: '#FFDE21',
                color: 'black',
                '&:hover': { backgroundColor: '#B8860B' }
              }}
            >
              {selectedProject ? 'Update Project' : 'Create Project'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Assign Employee Dialog */}
        <Dialog open={assignOpen} onClose={() => setAssignOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Assign Employee to Project</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <FormControl fullWidth error={assignTouched.projectId && !!assignErrors.projectId}>
                  <InputLabel>📋 Project *</InputLabel>
                  <Select
                    value={assignData.projectId}
                    onChange={(e) => handleAssignChange('projectId', e.target.value)}
                    onBlur={() => handleAssignBlur('projectId')}
                    label="📋 Project *"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: 'white',
                        borderRadius: '10px'
                      }
                    }}
                  >
                    {projects
                      .filter(project => 
                        user?.role === 'Admin' || 
                        user?.role === 'HR' || 
                        project.projectManagerId === user?.employeeId
                      )
                      .map((project) => (
                      <MenuItem key={project.projectId} value={project.projectId}>
                        {project.name} {project.projectManagerId === user?.employeeId ? '(You manage)' : ''}
                      </MenuItem>
                    ))}
                  </Select>
                  {assignTouched.projectId && assignErrors.projectId && (
                    <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                      {assignErrors.projectId}
                    </Typography>
                  )}
                </FormControl>
              </Grid>
              
              {/* Search and Filter Section */}
              <Grid item xs={12}>
                <Box sx={{ p: 2, backgroundColor: '#f5f5f5', borderRadius: '10px', mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold', color: 'black' }}>🔍 Search & Filter Employees</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Type employee name or email..."
                        placeholder="e.g. John Doe or john@company.com"
                        value={employeeSearch}
                        onChange={(e) => {
                          console.log('Search changed:', e.target.value);
                          setEmployeeSearch(e.target.value);
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            backgroundColor: 'white',
                            borderRadius: '8px'
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        select
                        label="Filter by Department"
                        value={departmentFilter}
                        onChange={(e) => {
                          console.log('Department filter changed:', e.target.value);
                          setDepartmentFilter(e.target.value);
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            backgroundColor: 'white',
                            borderRadius: '8px'
                          }
                        }}
                      >
                        <MenuItem value="">All Departments</MenuItem>
                        {departments.map((dept) => (
                          <MenuItem key={dept.departmentId} value={dept.departmentId}>
                            {dept.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        select
                        label="Filter by Designation"
                        value={designationFilter}
                        onChange={(e) => {
                          console.log('Designation filter changed:', e.target.value);
                          setDesignationFilter(e.target.value);
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            backgroundColor: 'white',
                            borderRadius: '8px'
                          }
                        }}
                      >
                        <MenuItem value="">All Designations</MenuItem>
                        {designations.map((desig) => (
                          <MenuItem key={desig.designationId} value={desig.designationId}>
                            {desig.title}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Found {filteredEmployees.length} of {employees.length} employees
                          </Typography>
                          <br />
                          <Typography variant="caption" color="text.secondary">
                            Departments: {departments.length}, Designations: {designations.length}
                          </Typography>
                        </Box>
                        <Button 
                          size="small" 
                          onClick={() => {
                            setEmployeeSearch('');
                            setDepartmentFilter('');
                            setDesignationFilter('');
                          }}
                          sx={{ color: '#B8860B' }}
                        >
                          Clear Filters
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
              
              {/* Employee Selection */}
              <Grid item xs={12}>
                <FormControl fullWidth error={assignTouched.employeeId && !!assignErrors.employeeId}>
                  <InputLabel>👤 Select Employee to Assign *</InputLabel>
                  <Select
                    value={assignData.employeeId}
                    onChange={(e) => handleAssignChange('employeeId', e.target.value)}
                    onBlur={() => handleAssignBlur('employeeId')}
                    label="👤 Select Employee to Assign *"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: 'white',
                        borderRadius: '10px'
                      }
                    }}
                  >
                    {filteredEmployees.length === 0 ? (
                      <MenuItem disabled>
                        No employees found matching your criteria
                      </MenuItem>
                    ) : (
                      filteredEmployees.map((employee) => {
                        const dept = departments.find(d => d.departmentId === employee.departmentId);
                        const desig = designations.find(d => d.designationId === employee.designationId);
                        return (
                          <MenuItem key={employee.employeeId} value={employee.employeeId}>
                            <Box sx={{ width: '100%' }}>
                              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                {employee.firstName} {employee.lastName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {employee.email} | {dept?.name || 'No Dept'} | {desig?.title || 'No Designation'}
                              </Typography>
                            </Box>
                          </MenuItem>
                        );
                      })
                    )}
                  </Select>
                  {assignTouched.employeeId && assignErrors.employeeId && (
                    <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                      {assignErrors.employeeId}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 2, mt: 0.5 }}>
                    {filteredEmployees.length} employees available
                  </Typography>
                </FormControl>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="👥 Role on Project"
                  value={assignData.roleOnProject}
                  onChange={(e) => handleAssignChange('roleOnProject', e.target.value)}
                  onBlur={() => handleAssignBlur('roleOnProject')}
                  error={assignTouched.roleOnProject && !!assignErrors.roleOnProject}
                  helperText={assignTouched.roleOnProject && assignErrors.roleOnProject}
                  placeholder="e.g. Senior Developer, Team Lead, etc."
                  required
                  inputProps={{ maxLength: 100 }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                      borderRadius: '10px'
                    }
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAssignOpen(false)} sx={{ color: 'black' }}>Cancel</Button>
            <Button 
              onClick={handleAssignEmployee} 
              variant="contained"
              sx={{
                backgroundColor: '#FFDE21',
                color: 'black',
                '&:hover': { backgroundColor: '#B8860B' }
              }}
            >
              Assign Employee
            </Button>
          </DialogActions>
        </Dialog>

        {/* Team Management Dialog */}
        <Dialog open={teamManageOpen} onClose={() => setTeamManageOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>Manage Team - {selectedProjectForTeam?.name}</DialogTitle>
          <DialogContent>
            <Typography variant="h6" sx={{ mb: 2, color: 'black' }}>Team Members</Typography>
            {selectedProjectForTeam?.teamMembers?.filter((member: any) => member.isActive).length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                No active team members in this project
              </Typography>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Employee Name</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Assignment Date</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedProjectForTeam?.teamMembers?.filter((member: any) => member.isActive).map((member: any) => (
                      <TableRow key={member.employeeId}>
                        <TableCell>{member.employeeName}</TableCell>
                        <TableCell>
                          <Chip 
                            label={member.roleOnProject}
                            variant="outlined"
                            size="small"
                            sx={{ backgroundColor: '#FFDE21', color: 'black' }}
                          />
                        </TableCell>
                        <TableCell>{dayjs(member.assignmentDate).format('DD/MM/YYYY')}</TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<PersonRemove />}
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to release ${member.employeeName} from this project?`)) {
                                handleReleaseTeamMember(selectedProjectForTeam.projectId, member.employeeId, member.employeeName);
                              }
                            }}
                          >
                            Release
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setTeamManageOpen(false)} sx={{ color: 'black' }}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default Projects;