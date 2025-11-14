import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Rating,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Grid,
  LinearProgress,
  Divider,
  Tabs,
  Tab,
} from '@mui/material';
import { Add, Star, TrendingUp, Assessment, People } from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../hooks';
import {
  fetchPerformanceReviews,
  createPerformanceReview,
  clearError,
} from '../store/slices/performanceSlice';

import { fetchEmployees } from '../store/slices/employeeSlice';
import { fetchProjects } from '../store/slices/projectSlice';
import { toast } from 'react-toastify';

const Performance: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { reviews, loading, error } = useAppSelector((state) => state.performance);
  const { employees } = useAppSelector((state) => state.employee);
  const { projects } = useAppSelector((state) => state.project);

  
  const [open, setOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    EmployeeId: '',
    ProjectId: '',
    TechnicalQualityRating: 0,
    CollaborationRating: 0,
    KeyDeliverablesAchieved: '',
    ProjectManagerFeedback: '',
    EmployeeSelfAppraisal: '',
  });

  useEffect(() => {
    dispatch(fetchPerformanceReviews());
    if (user?.role === 'Manager' || user?.role === 'Admin') {
      dispatch(fetchEmployees());
      dispatch(fetchProjects());
    }
  }, [dispatch, user?.role]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleSubmit = async () => {
    try {
      await dispatch(createPerformanceReview(formData)).unwrap();
      toast.success('Performance review created successfully!');
      setOpen(false);
      setFormData({
        EmployeeId: '',
        ProjectId: '',
        TechnicalQualityRating: 0,
        CollaborationRating: 0,
        KeyDeliverablesAchieved: '',
        ProjectManagerFeedback: '',
        EmployeeSelfAppraisal: '',
      });
      dispatch(fetchPerformanceReviews());
    } catch (error) {
      toast.error('Failed to create performance review');
    }
  };

  const getPerformanceColor = (level: string) => {
    switch (level) {
      case 'Excellent': return 'success';
      case 'Good': return 'primary';
      case 'Average': return 'warning';
      case 'Poor': return 'error';
      default: return 'default';
    }
  };

  // Analytics calculations
  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0 ? (reviews.reduce((sum, r) => sum + r.calculatedScore, 0) / totalReviews) : 0;
  const excellentCount = reviews.filter(r => r.performanceLevel === 'Excellent').length;
  const goodCount = reviews.filter(r => r.performanceLevel === 'Good').length;
  const averageCount = reviews.filter(r => r.performanceLevel === 'Average').length;
  const poorCount = reviews.filter(r => r.performanceLevel === 'Poor').length;

  // Performance distribution for visual chart
  const performanceData = [
    { label: 'Excellent', count: excellentCount, color: '#4caf50', percentage: totalReviews > 0 ? (excellentCount / totalReviews) * 100 : 0 },
    { label: 'Good', count: goodCount, color: '#2196f3', percentage: totalReviews > 0 ? (goodCount / totalReviews) * 100 : 0 },
    { label: 'Average', count: averageCount, color: '#ff9800', percentage: totalReviews > 0 ? (averageCount / totalReviews) * 100 : 0 },
    { label: 'Poor', count: poorCount, color: '#f44336', percentage: totalReviews > 0 ? (poorCount / totalReviews) * 100 : 0 },
  ];

  // Rating distribution
  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => {
    const count = reviews.filter(r => Math.round(r.calculatedScore) === rating).length;
    return {
      rating,
      count,
      percentage: totalReviews > 0 ? (count / totalReviews) * 100 : 0
    };
  });

  // Pie chart component using CSS
  const PieChart = ({ data, size = 200 }: { data: any[], size?: number }) => {
    const radius = (size / 2) - 10;
    const circumference = 2 * Math.PI * radius;
    let cumulativePercentage = 0;
    
    // Filter out items with 0 count for better visualization
    const filteredData = data.filter(item => item.count > 0);
    
    if (filteredData.length === 0) {
      return (
        <Box sx={{ position: 'relative', width: size, height: size, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography variant="body2" color="textSecondary" textAlign="center">
            No data available
          </Typography>
        </Box>
      );
    }
    
    return (
      <Box sx={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f0f0f0"
            strokeWidth="20"
          />
          {filteredData.map((item, index) => {
            const strokeDasharray = `${(item.percentage / 100) * circumference} ${circumference}`;
            const strokeDashoffset = -(cumulativePercentage / 100) * circumference;
            cumulativePercentage += item.percentage;
            
            return (
              <circle
                key={index}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth="20"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'all 0.3s ease' }}
              />
            );
          })}
        </svg>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center'
          }}
        >
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            {totalReviews}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Total Reviews
          </Typography>
        </Box>
      </Box>
    );
  };

  const canCreateReview = user?.role === 'Manager' || user?.role === 'Admin';
  const myReviews = reviews.filter(r => r.employeeId === user?.employeeId);
  const myAvgRating = myReviews.length > 0 ? (myReviews.reduce((sum, r) => sum + r.calculatedScore, 0) / myReviews.length) : 0;

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const TabPanel = ({ children, value, index }: { children: React.ReactNode, value: number, index: number }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>📊 Performance Reviews</Typography>
      
      {user?.role !== 'Admin' && (
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="My Performance" />
            {canCreateReview && <Tab label="All Performance" />}
          </Tabs>
        </Box>
      )}

      {user?.role !== 'Admin' && (
        <TabPanel value={tabValue} index={0}>
        {/* My Performance Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">My Performance Summary</Typography>
        </Box>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                      {myReviews.length}
                    </Typography>
                    <Typography variant="body1">My Reviews</Typography>
                  </Box>
                  <Assessment sx={{ fontSize: 48, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                      {myAvgRating.toFixed(1)}
                    </Typography>
                    <Typography variant="body1">My Average Rating</Typography>
                  </Box>
                  <Star sx={{ fontSize: 48, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                      {myReviews.filter(r => r.performanceLevel === 'Excellent').length}
                    </Typography>
                    <Typography variant="body1">Excellent Reviews</Typography>
                  </Box>
                  <TrendingUp sx={{ fontSize: 48, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              My Performance Reviews
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Project</TableCell>
                    <TableCell>Review Date</TableCell>
                    <TableCell>Technical Rating</TableCell>
                    <TableCell>Collaboration Rating</TableCell>
                    <TableCell>Overall Score</TableCell>
                    <TableCell>Performance Level</TableCell>
                    <TableCell>Manager Feedback</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {myReviews.map((review) => (
                    <TableRow key={review.reviewId}>
                      <TableCell>{review.projectName}</TableCell>
                      <TableCell>{new Date(review.reviewDate).toLocaleDateString()}</TableCell>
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
                      <TableCell>
                        <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {review.projectManagerFeedback || 'No feedback provided'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {myReviews.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="textSecondary">
                  No performance reviews found for your account.
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
        </TabPanel>
      )}

      {canCreateReview && (
        <TabPanel value={tabValue} index={user?.role === 'Admin' ? 0 : 1}>
          {/* All Performance Section */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5">Team Performance Analytics</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setOpen(true)}
            >
              Create Review
            </Button>
          </Box>

          {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                    {totalReviews}
                  </Typography>
                  <Typography variant="body1">Total Reviews</Typography>
                </Box>
                <Assessment sx={{ fontSize: 48, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                    {avgRating.toFixed(1)}
                  </Typography>
                  <Typography variant="body1">Average Rating</Typography>
                </Box>
                <Star sx={{ fontSize: 48, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                    {excellentCount}
                  </Typography>
                  <Typography variant="body1">Excellent Reviews</Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 48, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                    {new Set(reviews.map(r => r.employeeId)).size}
                  </Typography>
                  <Typography variant="body1">Employees Reviewed</Typography>
                </Box>
                <People sx={{ fontSize: 48, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Rating Distribution Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Rating Distribution (1-5 Stars)
              </Typography>
              {totalReviews > 0 ? (
                <Box sx={{ mt: 2 }}>
                  {ratingDistribution.map((item) => (
                    <Box key={item.rating} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Rating value={item.rating} readOnly size="small" />
                          <Typography variant="body2" sx={{ ml: 1 }}>({item.rating} Stars)</Typography>
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          {item.count} ({item.percentage.toFixed(1)}%)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={Math.max(item.percentage, item.count > 0 ? 8 : 0)}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: '#f0f0f0',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: item.rating >= 4 ? '#4caf50' : item.rating >= 3 ? '#ff9800' : '#f44336',
                            borderRadius: 4,
                          },
                        }}
                      />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body2" color="textSecondary">
                    No rating data available
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          {/* Reviews Table */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                All Performance Reviews
              </Typography>
              <TableContainer>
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
                        <TableCell>{new Date(review.reviewDate).toLocaleDateString()}</TableCell>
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
        </TabPanel>
      )}

      {/* Create Review Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create Performance Review</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Employee</InputLabel>
                <Select
                  value={formData.EmployeeId}
                  onChange={(e) => setFormData({ ...formData, EmployeeId: e.target.value })}
                >
                  {employees.map((emp) => (
                    <MenuItem key={emp.employeeId} value={emp.employeeId}>
                      {emp.firstName} {emp.lastName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Project</InputLabel>
                <Select
                  value={formData.ProjectId}
                  onChange={(e) => setFormData({ ...formData, ProjectId: e.target.value })}
                >
                  {projects.map((project) => (
                    <MenuItem key={project.projectId} value={project.projectId}>
                      {project.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography component="legend">Technical Quality Rating</Typography>
              <Rating
                value={formData.TechnicalQualityRating}
                onChange={(_, value) => setFormData({ ...formData, TechnicalQualityRating: value || 0 })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography component="legend">Collaboration Rating</Typography>
              <Rating
                value={formData.CollaborationRating}
                onChange={(_, value) => setFormData({ ...formData, CollaborationRating: value || 0 })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Key Deliverables Achieved"
                value={formData.KeyDeliverablesAchieved}
                onChange={(e) => setFormData({ ...formData, KeyDeliverablesAchieved: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Project Manager Feedback"
                value={formData.ProjectManagerFeedback}
                onChange={(e) => setFormData({ ...formData, ProjectManagerFeedback: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Employee Self Appraisal"
                value={formData.EmployeeSelfAppraisal}
                onChange={(e) => setFormData({ ...formData, EmployeeSelfAppraisal: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={loading}>
            Create Review
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Performance;