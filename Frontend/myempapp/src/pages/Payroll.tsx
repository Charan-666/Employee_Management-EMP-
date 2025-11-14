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
  Grid,
  Tabs,
  Tab,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  Alert,
  Pagination,
} from '@mui/material';
import { 
  Add, 
  ExpandMore, 
  AccountBalance, 
  TrendingUp, 
  Receipt,
  CheckCircle,
  Schedule,
  Download
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../hooks';
import {
  generatePayrollForAll,
  fetchPayrollSummary,
  fetchMyPayroll,
  fetchUnprocessedPayrolls,
  fetchProcessedPayrolls,
  processPayroll,
  clearError,
  clearSummary,
} from '../store/slices/payrollSlice';
import { toast } from 'react-toastify';

const Payroll: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { records, summary, unprocessedRecords, processedRecords, loading, error } = useAppSelector((state) => state.payroll);
  
  const [tabValue, setTabValue] = useState(0);
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [summaryDialogOpen, setSummaryDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    payPeriodStart: '',
    payPeriodEnd: '',
    payDate: '',
  });
  const [summaryData, setSummaryData] = useState({
    payPeriodStart: '',
    payPeriodEnd: '',
  });
  const [processedData, setProcessedData] = useState({
    payPeriodStart: '',
    payPeriodEnd: '',
  });
  const [page, setPage] = useState(1);
  const [myPayrollPage, setMyPayrollPage] = useState(1);
  const [processedPage, setProcessedPage] = useState(1);
  const recordsPerPage = 10;

  const isHROrAdmin = user?.role === 'HR' || user?.role === 'Admin';

  useEffect(() => {
    console.log('Payroll useEffect - isHROrAdmin:', isHROrAdmin, 'user:', user);
    if (isHROrAdmin) {
      console.log('Fetching unprocessed payrolls...');
      dispatch(fetchUnprocessedPayrolls());
    } else {
      console.log('Fetching my payroll...');
      dispatch(fetchMyPayroll());
    }
  }, [dispatch, isHROrAdmin]);

  useEffect(() => {
    console.log('Payroll state:', { records: records.length, unprocessedRecords: unprocessedRecords.length, summary, loading, error });
    if (error) {

      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch, records, unprocessedRecords, summary, loading]);

  const handleGeneratePayroll = async () => {
    try {
      await dispatch(generatePayrollForAll(formData)).unwrap();
      toast.success('Payroll generated successfully!');
      setGenerateDialogOpen(false);
      setFormData({ payPeriodStart: '', payPeriodEnd: '', payDate: '' });
      dispatch(fetchUnprocessedPayrolls());
    } catch (error: any) {
      toast.error(error || 'Failed to generate payroll');
    }
  };

  const handleFetchSummary = async () => {
    try {
      await dispatch(fetchPayrollSummary(summaryData)).unwrap();
      setSummaryDialogOpen(false);
      setSummaryData({ payPeriodStart: '', payPeriodEnd: '' });
    } catch (error) {
      toast.error('Failed to fetch payroll summary');
    }
  };

  const handleProcessPayroll = async (payrollRecordId: number) => {
    try {
      await dispatch(processPayroll(payrollRecordId)).unwrap();
      toast.success('Payroll processed successfully!');
      dispatch(fetchUnprocessedPayrolls());
    } catch (error) {
      toast.error('Failed to process payroll');
    }
  };

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-IN');

  const TabPanel = ({ children, value, index }: { children: React.ReactNode, value: number, index: number }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );

  const PayrollDetailCard = ({ record }: { record: any }) => (
    <Card sx={{ 
      mb: 2,
      borderRadius: '15px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
      border: '1px solid rgba(102, 126, 234, 0.1)',
      transition: 'all 0.3s ease',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.12)'
      }
    }}>
      <CardContent>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              {record.employeeName || 'My Payroll'}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Pay Period: {formatDate(record.payPeriodStart)} - {formatDate(record.payPeriodEnd)}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Pay Date: {formatDate(record.payDate)}
            </Typography>
            <Chip 
              label={record.isProcessed ? 'Processed' : 'Pending'} 
              color={record.isProcessed ? 'success' : 'warning'}
              size="small"
              sx={{ mt: 1 }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="h4" color="primary" gutterBottom>
                {formatCurrency(record.netPay)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Net Pay
              </Typography>
            </Box>
          </Grid>
        </Grid>

        <Accordion sx={{ mt: 2 }}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="subtitle1">Earnings & Deductions Breakdown</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom color="success.main">
                  💰 Earnings
                </Typography>
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell>Base Salary ({record.actualWorkingDays}/{record.workingDaysInPeriod} days)</TableCell>
                      <TableCell align="right">{formatCurrency(record.baseSalary * record.actualWorkingDays / record.workingDaysInPeriod)}</TableCell>
                    </TableRow>
                    {record.overtimePay > 0 && (
                      <TableRow>
                        <TableCell>Overtime Pay ({record.overtimeHours} hrs)</TableCell>
                        <TableCell align="right">{formatCurrency(record.overtimePay)}</TableCell>
                      </TableRow>
                    )}
                    {record.performanceBonus > 0 && (
                      <TableRow>
                        <TableCell>Performance Bonus {record.performanceScore && `(${record.performanceScore}/5)`}</TableCell>
                        <TableCell align="right">{formatCurrency(record.performanceBonus)}</TableCell>
                      </TableRow>
                    )}
                    {record.expenseReimbursements > 0 && (
                      <TableRow>
                        <TableCell>Tax-Free Reimbursements</TableCell>
                        <TableCell align="right">{formatCurrency(record.expenseReimbursements)}</TableCell>
                      </TableRow>
                    )}
                    {record.transportAllowance > 0 && (
                      <TableRow>
                        <TableCell>Travel Allowance/Claims</TableCell>
                        <TableCell align="right">{formatCurrency(record.transportAllowance)}</TableCell>
                      </TableRow>
                    )}
                    {record.medicalAllowance > 0 && (
                      <TableRow>
                        <TableCell>Taxable Claims/Allowances</TableCell>
                        <TableCell align="right">{formatCurrency(record.medicalAllowance)}</TableCell>
                      </TableRow>
                    )}
                    <TableRow sx={{ backgroundColor: 'success.light' }}>
                      <TableCell><strong>Gross Earnings</strong></TableCell>
                      <TableCell align="right"><strong>{formatCurrency(record.grossEarnings)}</strong></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom color="error.main">
                  💸 Deductions
                </Typography>
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell>Tax Deduction</TableCell>
                      <TableCell align="right">{formatCurrency(record.taxDeduction)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>PF Deduction</TableCell>
                      <TableCell align="right">{formatCurrency(record.pfDeduction)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>ESI Deduction</TableCell>
                      <TableCell align="right">{formatCurrency(record.esiDeduction)}</TableCell>
                    </TableRow>
                    {record.leaveDeduction > 0 && (
                      <TableRow>
                        <TableCell>Leave Deduction ({record.unpaidLeaveDays} days)</TableCell>
                        <TableCell align="right">{formatCurrency(record.leaveDeduction)}</TableCell>
                      </TableRow>
                    )}
                    {record.otherDeductions > 0 && (
                      <TableRow>
                        <TableCell>Absent Days Deduction</TableCell>
                        <TableCell align="right">{formatCurrency(record.otherDeductions)}</TableCell>
                      </TableRow>
                    )}
                    <TableRow sx={{ backgroundColor: 'error.light' }}>
                      <TableCell><strong>Total Deductions</strong></TableCell>
                      <TableCell align="right"><strong>{formatCurrency(record.totalDeductions)}</strong></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  📊 Attendance Summary
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="body2">Working Days: {record.workingDaysInPeriod}</Typography>
                  <Typography variant="body2">Actual Working Days: {record.actualWorkingDays}</Typography>
                  <Typography variant="body2">Attendance: {record.attendancePercentage.toFixed(1)}%</Typography>
                  {record.paidLeaveDays > 0 && <Typography variant="body2">Paid Leave Days: {record.paidLeaveDays}</Typography>}
                  {record.unpaidLeaveDays > 0 && <Typography variant="body2">Unpaid Leave Days: {record.unpaidLeaveDays}</Typography>}
                </Box>
              </Grid>
              
              {record.notes && (
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    📝 Notes
                  </Typography>
                  <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                    {record.notes}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </AccordionDetails>
        </Accordion>

        {isHROrAdmin && !record.isProcessed && (
          <Box sx={{ mt: 2, textAlign: 'right' }}>
            <Button
              variant="contained"
              startIcon={<CheckCircle />}
              onClick={() => handleProcessPayroll(record.payrollRecordId)}
              disabled={loading}
              sx={{
                background: 'linear-gradient(135deg, #56ab2f 0%, #a8e6cf 100%)',
                color: 'white',
                borderRadius: '10px',
                px: 3,
                py: 1,
                fontWeight: 'bold',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4a9b2a 0%, #95d3b8 100%)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 25px rgba(86, 171, 47, 0.3)'
                }
              }}
            >
              Process Payment
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
      p: 3
    }}>
      <Typography variant="h4" sx={{ mb: 3, color: '#2c3e50', fontWeight: 'bold', textAlign: 'center' }}>💰 Payroll Management System</Typography>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label={isHROrAdmin ? "Payroll Processing" : "My Payroll"} />
          {isHROrAdmin && <Tab label="Processed Payments" />}
          {isHROrAdmin && <Tab label="Payroll Summary" />}
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        {isHROrAdmin ? (
          <>
            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setGenerateDialogOpen(true)}
                sx={{
                  background: 'linear-gradient(135deg, #FFDE21 0%, #FFF8DC 100%)',
                  color: 'black',
                  borderRadius: '10px',
                  px: 3,
                  py: 1.5,
                  fontWeight: 'bold',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 25px rgba(255, 222, 33, 0.3)' }
                }}
              >
                Generate Payroll
              </Button>
              <Button
                variant="outlined"
                startIcon={<Receipt />}
                onClick={() => setSummaryDialogOpen(true)}
                sx={{
                  borderColor: '#FFDE21',
                  color: '#B8860B',
                  borderRadius: '10px',
                  px: 3,
                  py: 1.5,
                  fontWeight: 'bold',
                  '&:hover': { 
                    borderColor: '#B8860B',
                    backgroundColor: 'rgba(255, 222, 33, 0.1)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                View Summary
              </Button>
            </Box>

            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} md={4}>
                <Card sx={{
                  borderRadius: '15px',
                  background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
                  boxShadow: '0 8px 32px rgba(255, 154, 158, 0.3)',
                  border: 'none'
                }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ color: 'white', fontWeight: 'bold' }}>Pending Processing</Typography>
                    <Typography variant="h3" sx={{ color: 'white', fontWeight: 'bold' }}>{unprocessedRecords.length}</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card sx={{
                  borderRadius: '15px',
                  background: 'linear-gradient(135deg, #FFDE21 0%, #FFF8DC 100%)',
                  boxShadow: '0 8px 32px rgba(255, 222, 33, 0.3)',
                  border: 'none'
                }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ color: 'black', fontWeight: 'bold' }}>Total Pending Amount</Typography>
                    <Typography variant="h3" sx={{ color: 'black', fontWeight: 'bold' }}>
                      {formatCurrency(unprocessedRecords.reduce((sum, r) => sum + r.netPay, 0))}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card sx={{
                  borderRadius: '15px',
                  background: 'linear-gradient(135deg, #56ab2f 0%, #a8e6cf 100%)',
                  boxShadow: '0 8px 32px rgba(86, 171, 47, 0.3)',
                  border: 'none'
                }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ color: 'white', fontWeight: 'bold' }}>Avg. Net Pay</Typography>
                    <Typography variant="h3" sx={{ color: 'white', fontWeight: 'bold' }}>
                      {unprocessedRecords.length > 0 
                        ? formatCurrency(unprocessedRecords.reduce((sum, r) => sum + r.netPay, 0) / unprocessedRecords.length)
                        : '₹0.00'
                      }
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Typography variant="h5" sx={{ mb: 2 }}>Unprocessed Payrolls ({unprocessedRecords.length})</Typography>
            {unprocessedRecords.length === 0 ? (
              <Alert severity="info">No unprocessed payroll records found.</Alert>
            ) : (
              <>
                {[...unprocessedRecords]
                  .sort((a, b) => new Date(a.payPeriodStart).getTime() - new Date(b.payPeriodStart).getTime())
                  .slice((page - 1) * recordsPerPage, page * recordsPerPage)
                  .map((record) => (
                    <PayrollDetailCard key={record.payrollRecordId} record={record} />
                  ))}
                
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                  <Pagination
                    count={Math.ceil(unprocessedRecords.length / recordsPerPage)}
                    page={page}
                    onChange={(e, newPage) => setPage(newPage)}
                    color="primary"
                    size="large"
                  />
                </Box>
              </>
            )}
          </>
        ) : (
          <>
            <Typography variant="h5" sx={{ mb: 2 }}>My Payroll History ({records.length})</Typography>
            {records.length === 0 ? (
              <Alert severity="info">No payroll records found.</Alert>
            ) : (
              <>
                {[...records]
                  .sort((a, b) => new Date(b.payPeriodStart).getTime() - new Date(a.payPeriodStart).getTime())
                  .slice((myPayrollPage - 1) * recordsPerPage, myPayrollPage * recordsPerPage)
                  .map((record) => (
                    <PayrollDetailCard key={record.payrollRecordId} record={record} />
                  ))}
                
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                  <Pagination
                    count={Math.ceil(records.length / recordsPerPage)}
                    page={myPayrollPage}
                    onChange={(e, newPage) => setMyPayrollPage(newPage)}
                    color="primary"
                    size="large"
                  />
                </Box>
              </>
            )}
          </>
        )}
      </TabPanel>

      {isHROrAdmin && (
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                const now = new Date();
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                setProcessedData({
                  payPeriodStart: startOfMonth.toISOString().split('T')[0],
                  payPeriodEnd: endOfMonth.toISOString().split('T')[0]
                });
              }}
            >
              This Month
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                setProcessedData({
                  payPeriodStart: '2025-01-01',
                  payPeriodEnd: '2025-12-31'
                });
              }}
            >
              All 2025
            </Button>
            <TextField
              type="date"
              label="Start Date"
              InputLabelProps={{ shrink: true }}
              value={processedData.payPeriodStart}
              onChange={(e) => {
                e.stopPropagation();
                setProcessedData({ ...processedData, payPeriodStart: e.target.value });
              }}
              onClick={(e) => e.stopPropagation()}
              size="small"
            />
            <TextField
              type="date"
              label="End Date"
              InputLabelProps={{ shrink: true }}
              value={processedData.payPeriodEnd}
              onChange={(e) => {
                e.stopPropagation();
                setProcessedData({ ...processedData, payPeriodEnd: e.target.value });
              }}
              onClick={(e) => e.stopPropagation()}
              size="small"
            />
            <Button
              variant="contained"
              onClick={async () => {
                if (processedData.payPeriodStart && processedData.payPeriodEnd) {
                  console.log('Loading processed payments for:', processedData);
                  try {
                    await dispatch(fetchProcessedPayrolls(processedData)).unwrap();
                    console.log('Processed payments loaded successfully');
                  } catch (error) {

                    toast.error('Failed to load processed payments');
                  }
                } else {
                  toast.error('Please select both start and end dates');
                }
              }}
              disabled={loading}
            >
              Load Processed Payments
            </Button>
          </Box>

          <Typography variant="h5" sx={{ mb: 2 }}>Processed Payments ({processedRecords.length})</Typography>
          {processedRecords.length === 0 ? (
            <Alert severity="info">No processed payments found. Select a date range and click "Load Processed Payments" to view processed payments.</Alert>
          ) : (
            <>
              {[...processedRecords]
                .sort((a, b) => new Date(b.payPeriodStart).getTime() - new Date(a.payPeriodStart).getTime())
                .slice((processedPage - 1) * recordsPerPage, processedPage * recordsPerPage)
                .map((record) => (
                  <PayrollDetailCard key={record.payrollRecordId} record={record} />
                ))}
              
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                <Pagination
                  count={Math.ceil(processedRecords.length / recordsPerPage)}
                  page={processedPage}
                  onChange={(e, newPage) => setProcessedPage(newPage)}
                  color="primary"
                  size="large"
                />
              </Box>
            </>
          )}
        </TabPanel>
      )}

      {isHROrAdmin && (
        <TabPanel value={tabValue} index={2}>
          <Typography variant="h5" sx={{ mb: 3 }}>Payroll Summary</Typography>
          {summary ? (
            <Box>
              <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} md={3}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>Total Employees</Typography>
                      <Typography variant="h3" color="primary">{summary.totalEmployees}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>Gross Earnings</Typography>
                      <Typography variant="h3" color="success.main">
                        {formatCurrency(summary.totalGrossEarnings)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>Total Deductions</Typography>
                      <Typography variant="h3" color="error.main">
                        {formatCurrency(summary.totalDeductions)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>Net Pay</Typography>
                      <Typography variant="h3" color="primary">
                        {formatCurrency(summary.totalNetPay)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              <Typography variant="h6" sx={{ mb: 2 }}>
                Pay Period: {formatDate(summary.payPeriodStart)} - {formatDate(summary.payPeriodEnd)}
              </Typography>

              <TableContainer component={Paper} sx={{
                borderRadius: '15px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
                overflow: 'hidden'
              }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ background: 'linear-gradient(135deg, #FFDE21 0%, #FFF8DC 100%)' }}>
                      <TableCell sx={{ fontWeight: 'bold', color: 'black' }}>Employee</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', color: 'black' }}>Base Salary</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', color: 'black' }}>Gross Earnings</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', color: 'black' }}>Deductions</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', color: 'black' }}>Net Pay</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 'bold', color: 'black' }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {summary.payrollRecords.map((record) => (
                      <TableRow key={record.payrollRecordId}>
                        <TableCell>{record.employeeName}</TableCell>
                        <TableCell align="right">{formatCurrency(record.baseSalary)}</TableCell>
                        <TableCell align="right">{formatCurrency(record.grossEarnings)}</TableCell>
                        <TableCell align="right">{formatCurrency(record.totalDeductions)}</TableCell>
                        <TableCell align="right">{formatCurrency(record.netPay)}</TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={record.isProcessed ? 'Processed' : 'Pending'} 
                            color={record.isProcessed ? 'success' : 'warning'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          ) : (
            <Alert severity="info">
              No payroll summary loaded. Use "View Summary" to load data for a specific period.
            </Alert>
          )}
        </TabPanel>
      )}

      {/* Generate Payroll Dialog */}
      <Dialog open={generateDialogOpen} onClose={() => setGenerateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Generate Payroll</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Pay Period Start"
                InputLabelProps={{ shrink: true }}
                value={formData.payPeriodStart}
                onChange={(e) => setFormData({ ...formData, payPeriodStart: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Pay Period End"
                InputLabelProps={{ shrink: true }}
                value={formData.payPeriodEnd}
                onChange={(e) => setFormData({ ...formData, payPeriodEnd: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="date"
                label="Pay Date"
                InputLabelProps={{ shrink: true }}
                value={formData.payDate}
                onChange={(e) => setFormData({ ...formData, payDate: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGenerateDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleGeneratePayroll} 
            variant="contained" 
            disabled={loading || !formData.payPeriodStart || !formData.payPeriodEnd || !formData.payDate}
          >
            Generate Payroll
          </Button>
        </DialogActions>
      </Dialog>

      {/* Summary Dialog */}
      <Dialog open={summaryDialogOpen} onClose={() => setSummaryDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>View Payroll Summary</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Pay Period Start"
                InputLabelProps={{ shrink: true }}
                value={summaryData.payPeriodStart}
                onChange={(e) => setSummaryData({ ...summaryData, payPeriodStart: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Pay Period End"
                InputLabelProps={{ shrink: true }}
                value={summaryData.payPeriodEnd}
                onChange={(e) => setSummaryData({ ...summaryData, payPeriodEnd: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSummaryDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleFetchSummary} 
            variant="contained" 
            disabled={loading || !summaryData.payPeriodStart || !summaryData.payPeriodEnd}
          >
            View Summary
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Payroll;