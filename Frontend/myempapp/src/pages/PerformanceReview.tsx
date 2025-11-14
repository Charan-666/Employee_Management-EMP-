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
  Rating,
  Tabs,
  Tab,
  MenuItem,
} from '@mui/material';
import { Add, Assessment } from '@mui/icons-material';
import dayjs from 'dayjs';
import { useAppSelector, useAppDispatch } from '../hooks';
import { 
  fetchPerformanceReviews, 
  createPerformanceReview,
  fetchEmployeePerformanceSummary 
} from '../store/slices/performanceSlice';
import { fetchProjects, fetchEmployeeProjectPerformance } from '../store/slices/projectSlice';
import { fetchEmployees } from '../store/slices/employeeSlice';
import { toast } from 'react-toastify';

const PerformanceReview: React.FC = () => {
  const dispatch = useAppDispatch();
  const { reviews, loading } = useAppSelector((state) => state.performance);
  const { projects, performanceData } = useAppSelector((state) => state.project);
  const { employees } = useAppSelector((state) => state.employee);
  const { user } = useAppSelector((state) => state.auth);
  
  const [tabValue, setTabValue] = useState(0);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewData, setReviewData] = useState({
    employeeId: '',
    projectId: '',
    technicalQualityRating: 3,
    collaborationRating: 3,
    keyDeliverablesAchieved: '',
    projectManagerFeedback: '',
    employeeSelfAppraisal: '',
  });


  useEffect(() => {
    dispatch(fetchPerformanceReviews());
    dispatch(fetchProjects());
    dispatch(fetchEmployees());
    if (user?.employeeId) {
      dispatch(fetchEmployeeProjectPerformance(user.employeeId));
    }
  }, [dispatch, user?.employeeId]);

  const handleCreateReview = async () => {
    if (!reviewData.employeeId || !reviewData.projectId) {
      toast.error('Please select employee and project');
      return;
    }
    
    try {
      await dispatch(createPerformanceReview(reviewData)).unwrap();
      toast.success('Performance review created successfully');
      setReviewOpen(false);
      setReviewData({
        employeeId: '',
        projectId: '',
        technicalQualityRating: 3,
        collaborationRating: 3,
        keyDeliverablesAchieved: '',
        projectManagerFeedback: '',
        employeeSelfAppraisal: '',
      });
      dispatch(fetchPerformanceReviews());
    } catch (error) {
      toast.error('Failed to create performance review');
    }
  };

  const canManageReviews = user?.role === 'Admin' || user?.role === 'HR' || user?.role === 'Manager';

  const getPerformanceColor = (level: string) => {
    switch (level) {
      case 'Excellent': return 'success';
      case 'Good': return 'primary';
      case 'Average': return 'warning';
      case 'Poor': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'white', p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" sx={{ color: 'black', fontWeight: 'bold' }}>📊 Performance Reviews</Typography>
        {canManageReviews && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setReviewOpen(true)}
            sx={{
              backgroundColor: '#FFDE21',
              color: 'black',
              '&:hover': { backgroundColor: '#B8860B' }
            }}
          >
            Create Review
          </Button>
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
        <Tab label="All Reviews" />
        <Tab label="My Performance" />
      </Tabs>

      {tabValue === 0 && (
        <Card sx={{ backgroundColor: '#FFDE21', borderRadius: '15px' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ color: 'black', fontWeight: 'bold' }}>
              📋 Performance Reviews
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Employee</TableCell>
                    <TableCell>Project</TableCell>
                    <TableCell>Review Date</TableCell>
                    <TableCell>Technical Rating</TableCell>
                    <TableCell>Collaboration Rating</TableCell>
                    <TableCell>Overall Score</TableCell>
                    <TableCell>Performance Level</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reviews.map((review) => (
                    <TableRow key={review.reviewId}>
                      <TableCell>{review.employeeName}</TableCell>
                      <TableCell>{review.projectName}</TableCell>
                      <TableCell>{dayjs(review.reviewDate).format('DD/MM/YYYY')}</TableCell>
                      <TableCell>
                        <Rating value={review.technicalQualityRating} readOnly size="small" />
                      </TableCell>
                      <TableCell>
                        <Rating value={review.collaborationRating} readOnly size="small" />
                      </TableCell>
                      <TableCell>{review.calculatedScore.toFixed(1)}</TableCell>
                      <TableCell>
                        <Chip 
                          label={review.performanceLevel}
                          color={getPerformanceColor(review.performanceLevel) as any}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {tabValue === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ backgroundColor: '#FFDE21', borderRadius: '15px' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ color: 'black', fontWeight: 'bold' }}>
                  📈 My Performance Analytics
                </Typography>
                {performanceData ? (
                  <Box>
                    <Typography variant="body1">Total Projects: {performanceData.totalProjects}</Typography>
                    <Typography variant="body1">Completed Projects: {performanceData.completedProjects}</Typography>
                    <Typography variant="body1">Active Projects: {performanceData.activeProjects}</Typography>
                    <Typography variant="body1">On-Time Completion Rate: {performanceData.onTimeCompletionRate.toFixed(1)}%</Typography>
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Loading performance data...
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card sx={{ backgroundColor: '#FFDE21', borderRadius: '15px' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ color: 'black', fontWeight: 'bold' }}>
                  🎯 My Reviews
                </Typography>
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Project</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Score</TableCell>
                        <TableCell>Level</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reviews.filter(r => r.employeeId === user?.employeeId).map((review) => (
                        <TableRow key={review.reviewId}>
                          <TableCell>{review.projectName}</TableCell>
                          <TableCell>{dayjs(review.reviewDate).format('DD/MM/YYYY')}</TableCell>
                          <TableCell>{review.calculatedScore.toFixed(1)}</TableCell>
                          <TableCell>
                            <Chip 
                              label={review.performanceLevel}
                              color={getPerformanceColor(review.performanceLevel) as any}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Create Review Dialog */}
      <Dialog open={reviewOpen} onClose={() => setReviewOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create Performance Review</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                select
                label="Employee"
                value={reviewData.employeeId}
                onChange={(e) => setReviewData({ ...reviewData, employeeId: e.target.value })}
              >
                {employees.map((employee) => (
                  <MenuItem key={employee.employeeId} value={employee.employeeId}>
                    {employee.firstName} {employee.lastName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                select
                label="Project"
                value={reviewData.projectId}
                onChange={(e) => setReviewData({ ...reviewData, projectId: e.target.value })}
              >
                {projects.map((project) => (
                  <MenuItem key={project.projectId} value={project.projectId}>
                    {project.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <Typography component="legend">Technical Quality Rating</Typography>
              <Rating
                value={reviewData.technicalQualityRating}
                onChange={(e, newValue) => setReviewData({ ...reviewData, technicalQualityRating: newValue || 1 })}
              />
            </Grid>
            <Grid item xs={6}>
              <Typography component="legend">Collaboration Rating</Typography>
              <Rating
                value={reviewData.collaborationRating}
                onChange={(e, newValue) => setReviewData({ ...reviewData, collaborationRating: newValue || 1 })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Key Deliverables Achieved"
                value={reviewData.keyDeliverablesAchieved}
                onChange={(e) => setReviewData({ ...reviewData, keyDeliverablesAchieved: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Project Manager Feedback"
                value={reviewData.projectManagerFeedback}
                onChange={(e) => setReviewData({ ...reviewData, projectManagerFeedback: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewOpen(false)} sx={{ color: 'black' }}>Cancel</Button>
          <Button 
            onClick={handleCreateReview} 
            variant="contained"
            sx={{
              backgroundColor: '#FFDE21',
              color: 'black',
              '&:hover': { backgroundColor: '#B8860B' }
            }}
          >
            Create Review
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PerformanceReview;