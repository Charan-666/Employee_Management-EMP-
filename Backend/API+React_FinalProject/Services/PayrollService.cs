using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class PayrollService : IPayrollService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly ICommunicationService _communicationService;
        private readonly IEmailService _emailService;

        // Payroll calculation constants
        private const decimal OvertimeMultiplier = 1.5m;
        private const decimal TaxRate = 0.10m; // 10% tax
        private const decimal PFRate = 0.12m; // 12% PF
        private const decimal ESIRate = 0.0175m; // 1.75% ESI
        
        // Monthly allowances (recurring salary components) - tax-free limits
        private const decimal MonthlyMedicalAllowance = 2000m;
        private const decimal MonthlyTravelAllowance = 1500m;
        private const decimal MonthlyEducationAllowance = 3000m;
        
        // Higher Education Sponsorship - Company sponsored education with different tax treatment
        private const decimal HigherEducationSponsorshipLimit = 50000m; // Annual limit for company sponsorship
        private const decimal HigherEducationTaxRate = 0.05m; // 5% tax on sponsored education (reduced rate)
        // Miscellaneous claims have no allowance - always taxable

        public PayrollService(IUnitOfWork unitOfWork, IMapper mapper, ICommunicationService communicationService, IEmailService emailService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _communicationService = communicationService;
            _emailService = emailService;
        }

        public async Task<PayrollSummaryDto> GeneratePayrollAsync(GeneratePayrollDto generateDto)
        {
            // Validate that payroll period is not in the future
            var currentDate = DateTime.UtcNow.Date;
            if (generateDto.PayPeriodStart.Date > currentDate)
            {
                throw new InvalidOperationException($"Cannot generate payroll for future period. Pay period starts {generateDto.PayPeriodStart:yyyy-MM-dd} but current date is {currentDate:yyyy-MM-dd}");
            }
            
            var employees = generateDto.EmployeeIds?.Any() == true
                ? await GetEmployeesByIds(generateDto.EmployeeIds)
                : await _unitOfWork.EmployeeRepository.GetAllAsync();

            var activeEmployees = employees.Where(e => e.Status == EmployeeStatus.Active).ToList();
            var payrollRecords = new List<PayrollRecord>();

            foreach (var employee in activeEmployees)
            {
                // Check if payroll already exists for this period
                var existingPayroll = await _unitOfWork.PayrollRepository
                    .GetPayrollByEmployeeAndPeriodAsync(employee.EmployeeId, generateDto.PayPeriodStart, generateDto.PayPeriodEnd);

                if (existingPayroll != null) continue;

                var payrollRecord = await CalculatePayrollForEmployee(employee, generateDto.PayPeriodStart, generateDto.PayPeriodEnd, generateDto.PayDate);
                payrollRecords.Add(payrollRecord);
                await _unitOfWork.PayrollRepository.AddAsync(payrollRecord);
            }

            await _unitOfWork.SaveChangesAsync();

            return new PayrollSummaryDto
            {
                TotalEmployees = payrollRecords.Count,
                TotalGrossEarnings = payrollRecords.Sum(p => p.GrossEarnings),
                TotalDeductions = payrollRecords.Sum(p => p.TotalDeductions),
                TotalNetPay = payrollRecords.Sum(p => p.NetPay),
                PayPeriodStart = generateDto.PayPeriodStart,
                PayPeriodEnd = generateDto.PayPeriodEnd,
                PayrollRecords = _mapper.Map<List<PayrollRecordDto>>(payrollRecords)
            };
        }

        private async Task<PayrollRecord> CalculatePayrollForEmployee(Employee employee, DateTime startDate, DateTime endDate, DateTime payDate)
        {
            // Get attendance data
            var attendanceRecords = await GetAttendanceForPeriod(employee.EmployeeId, startDate, endDate);
            var workingDays = CalculateWorkingDays(startDate, endDate);
            var actualWorkingDays = attendanceRecords.Count(a => a.Status == AttendanceStatus.OnTime || a.Status == AttendanceStatus.Late || a.Status == AttendanceStatus.OnLeave);
            var overtimeHours = attendanceRecords.Sum(a => a.Overtime?.TotalHours ?? 0);

            // Get leave data
            var leaveRequests = await GetApprovedLeavesForPeriod(employee.EmployeeId, startDate, endDate);
            var paidLeaveDays = leaveRequests.Where(l => l.LeaveType != LeaveType.Unpaid).Sum(l => (l.EndDate - l.StartDate).Days + 1);
            var unpaidLeaveDays = leaveRequests.Where(l => l.LeaveType == LeaveType.Unpaid).Sum(l => (l.EndDate - l.StartDate).Days + 1);

            // Get performance data
            var performanceScore = await GetLatestPerformanceScore(employee.EmployeeId);
            var performanceBonus = CalculatePerformanceBonus(employee.BaseSalary ?? 0, performanceScore);

            // Get claims by type and calculate tax implications
            var medicalClaims = await GetClaimsByType(employee.EmployeeId, startDate, endDate, ClaimType.Medical);
            var travelClaims = await GetClaimsByType(employee.EmployeeId, startDate, endDate, ClaimType.Travel);
            var educationClaims = await GetClaimsByType(employee.EmployeeId, startDate, endDate, ClaimType.Education);
            var miscellaneousClaims = await GetClaimsByType(employee.EmployeeId, startDate, endDate, ClaimType.Miscellaneous);
            
            // Calculate tax-free and taxable portions for each claim type
            var taxFreeMedical = Math.Min(medicalClaims, MonthlyMedicalAllowance);
            var taxableMedical = Math.Max(0, medicalClaims - MonthlyMedicalAllowance);
            
            var taxFreeTravel = Math.Min(travelClaims, MonthlyTravelAllowance);
            var taxableTravel = Math.Max(0, travelClaims - MonthlyTravelAllowance);
            
            // Separate regular education and higher education sponsorship
            var (regularEducationClaims, higherEducationClaims) = await SeparateEducationClaims(employee.EmployeeId, startDate, endDate);
            
            var taxFreeEducation = Math.Min(regularEducationClaims, MonthlyEducationAllowance);
            var taxableEducation = Math.Max(0, regularEducationClaims - MonthlyEducationAllowance);
            
            // Higher education sponsorship - special tax treatment
            var annualHigherEducationUsed = await GetAnnualHigherEducationUsage(employee.EmployeeId, startDate.Year);
            var availableHigherEducationLimit = Math.Max(0, HigherEducationSponsorshipLimit - annualHigherEducationUsed);
            var sponsoredEducationAmount = Math.Min(higherEducationClaims, availableHigherEducationLimit);
            var excessHigherEducation = Math.Max(0, higherEducationClaims - availableHigherEducationLimit);
            
            // Miscellaneous claims are always taxable (no allowance)
            var taxableMiscellaneous = miscellaneousClaims;
            
            // Calculate recurring allowances (only if no claims made for that type)
            var medicalAllowance = medicalClaims > 0 ? 0 : MonthlyMedicalAllowance;
            var travelAllowance = travelClaims > 0 ? 0 : MonthlyTravelAllowance;
            var educationAllowance = (regularEducationClaims + higherEducationClaims) > 0 ? 0 : MonthlyEducationAllowance;

            // Calculate base salary for the period - assign default if not set
            var baseSalary = employee.BaseSalary ?? GetDefaultSalaryByRole(employee);
            
            // Update employee record with default salary if it was null
            if (employee.BaseSalary == null)
            {
                employee.BaseSalary = baseSalary;
                _unitOfWork.EmployeeRepository.Update(employee);
            }
            var dailySalary = baseSalary / workingDays;

            // Calculate attendance-based salary (stricter calculation)
            var attendancePercentage = workingDays > 0 ? (decimal)actualWorkingDays / workingDays * 100 : 0;
            var attendanceBasedSalary = Math.Max(0, actualWorkingDays * dailySalary); // Pay only for actual working days
            
            Console.WriteLine($"Employee {employee.EmployeeId}: WorkingDays={workingDays}, ActualWorkingDays={actualWorkingDays}, AttendancePercentage={attendancePercentage:F1}%, AttendanceBasedSalary={attendanceBasedSalary:F2}");
            
            var overtimePay = Math.Max(0, (decimal)overtimeHours * (dailySalary / 8) * OvertimeMultiplier);
            var leaveDeduction = Math.Max(0, unpaidLeaveDays * dailySalary);
            var absentDays = Math.Max(0, workingDays - actualWorkingDays); // Days not worked (absent without leave)
            var absentDaysDeduction = Math.Max(0, absentDays * dailySalary); // Deduct for absent days

            // Calculate gross earnings (stricter - based on actual attendance)
            // Include either recurring allowances OR claims (tax-free + taxable portions)
            var grossEarnings = Math.Max(0, attendanceBasedSalary + overtimePay + performanceBonus + 
                              medicalAllowance + travelAllowance + educationAllowance + // Recurring allowances
                              taxFreeMedical + taxFreeTravel + taxFreeEducation + // Tax-free claim portions
                              sponsoredEducationAmount + // Higher education sponsorship (special tax rate)
                              taxableMedical + taxableTravel + taxableEducation + excessHigherEducation + taxableMiscellaneous); // Taxable portions

            // Calculate deductions with special tax rate for higher education sponsorship
            var regularTaxableAmount = Math.Max(0, grossEarnings - sponsoredEducationAmount);
            var regularTaxDeduction = Math.Max(0, regularTaxableAmount * TaxRate);
            var higherEducationTaxDeduction = Math.Max(0, sponsoredEducationAmount * HigherEducationTaxRate); // Reduced tax rate
            var totalTaxDeduction = Math.Max(0, regularTaxDeduction + higherEducationTaxDeduction);
            
            var pfDeduction = Math.Max(0, baseSalary * PFRate);
            var esiDeduction = Math.Max(0, grossEarnings * ESIRate);
            
            // Cap total deductions to not exceed gross earnings (prevent negative pay)
            var calculatedDeductions = totalTaxDeduction + pfDeduction + esiDeduction;
            var totalDeductions = Math.Min(calculatedDeductions, grossEarnings);

            // Calculate net pay - ensure it's never negative
            var netPay = Math.Max(0, grossEarnings - totalDeductions);

            return new PayrollRecord
            {
                EmployeeId = employee.EmployeeId,
                PayPeriodStart = startDate,
                PayPeriodEnd = endDate,
                PayDate = payDate,
                BaseSalary = baseSalary,
                WorkingDaysInPeriod = workingDays,
                ActualWorkingDays = actualWorkingDays,
                AttendancePercentage = attendancePercentage,
                OvertimeHours = (decimal)overtimeHours,
                OvertimePay = overtimePay,
                PaidLeaveDays = paidLeaveDays,
                UnpaidLeaveDays = unpaidLeaveDays,
                LeaveDeduction = leaveDeduction,
                PerformanceBonus = performanceBonus,
                PerformanceScore = performanceScore,
                ExpenseReimbursements = taxFreeMedical + taxFreeTravel + taxFreeEducation, // Tax-free reimbursements
                HRAAllowance = 0, // Not used in this system
                TransportAllowance = travelAllowance + taxableTravel, // Travel allowance + taxable excess
                MedicalAllowance = medicalAllowance + taxableMedical + taxableEducation + taxableMiscellaneous, // All other taxable amounts
                TaxDeduction = totalTaxDeduction,
                PFDeduction = pfDeduction,
                ESIDeduction = esiDeduction,
                OtherDeductions = absentDaysDeduction, // Store absent days deduction here
                GrossEarnings = grossEarnings,
                TotalDeductions = totalDeductions,
                NetPay = netPay,
                CalculatedAt = DateTime.UtcNow,
                IsProcessed = false,
                Notes = string.Join("; ", new[] {
                    absentDaysDeduction > 0 ? $"Absent days deduction: {absentDays} days" : null,
                    taxableMedical > 0 ? $"Excess medical claims taxed: ₹{taxableMedical:N2}" : null,
                    taxableTravel > 0 ? $"Excess travel claims taxed: ₹{taxableTravel:N2}" : null,
                    taxableEducation > 0 ? $"Excess education claims taxed: ₹{taxableEducation:N2}" : null,
                    sponsoredEducationAmount > 0 ? $"Higher education sponsored: ₹{sponsoredEducationAmount:N2} (5% tax)" : null,
                    excessHigherEducation > 0 ? $"Excess higher education taxed: ₹{excessHigherEducation:N2}" : null,
                    taxableMiscellaneous > 0 ? $"Miscellaneous claims taxed: ₹{taxableMiscellaneous:N2}" : null
                }.Where(n => !string.IsNullOrEmpty(n)))
            };
        }

        private async Task<IEnumerable<Employee>> GetEmployeesByIds(List<int> employeeIds)
        {
            var allEmployees = await _unitOfWork.EmployeeRepository.GetAllAsync();
            return allEmployees.Where(e => employeeIds.Contains(e.EmployeeId));
        }

        private async Task<IEnumerable<Attendance>> GetAttendanceForPeriod(int employeeId, DateTime startDate, DateTime endDate)
        {
            var allAttendance = await _unitOfWork.AttendanceRepository.GetAllAsync();
            var filteredAttendance = allAttendance.Where(a => a.EmployeeId == employeeId && 
                                          a.CheckInTime.Date >= startDate.Date && 
                                          a.CheckInTime.Date <= endDate.Date);
            
            Console.WriteLine($"Employee {employeeId} attendance for {startDate:yyyy-MM-dd} to {endDate:yyyy-MM-dd}: {filteredAttendance.Count()} records");
            foreach (var att in filteredAttendance)
            {
                Console.WriteLine($"  Date: {att.CheckInTime:yyyy-MM-dd}, Status: {att.Status}");
            }
            
            return filteredAttendance;
        }

        private async Task<IEnumerable<LeaveRequest>> GetApprovedLeavesForPeriod(int employeeId, DateTime startDate, DateTime endDate)
        {
            var allLeaves = await _unitOfWork.LeaveRequestRepository.GetAllAsync();
            return allLeaves.Where(l => l.EmployeeId == employeeId && 
                                      l.Status == RequestStatus.Approved &&
                                      l.StartDate <= endDate && l.EndDate >= startDate);
        }

        private async Task<decimal?> GetLatestPerformanceScore(int employeeId)
        {
            var allReviews = await _unitOfWork.PerformanceReviewRepository.GetAllAsync();
            var latestReview = allReviews.Where(r => r.EmployeeId == employeeId)
                                       .OrderByDescending(r => r.ReviewDate)
                                       .FirstOrDefault();
            return latestReview?.CalculatedScore;
        }

        private async Task<decimal> GetClaimsByType(int employeeId, DateTime startDate, DateTime endDate, ClaimType claimType)
        {
            var allClaims = await _unitOfWork.ExpenseClaimRepository.GetAllAsync();
            // Get total claims amount by type (approved or paid) in this period
            return allClaims.Where(c => c.EmployeeId == employeeId && 
                                      c.ClaimType == claimType &&
                                      (c.Status == RequestStatus.Approved || c.PaymentStatus == ClaimPaymentStatus.Paid) &&
                                      c.DateOfExpense >= startDate && c.DateOfExpense <= endDate)
                          .Sum(c => c.Amount);
        }
        
        private async Task<(decimal regularEducation, decimal higherEducation)> SeparateEducationClaims(int employeeId, DateTime startDate, DateTime endDate)
        {
            var allClaims = await _unitOfWork.ExpenseClaimRepository.GetAllAsync();
            var educationClaims = allClaims.Where(c => c.EmployeeId == employeeId && 
                                                     c.ClaimType == ClaimType.Education &&
                                                     (c.Status == RequestStatus.Approved || c.PaymentStatus == ClaimPaymentStatus.Paid) &&
                                                     c.DateOfExpense >= startDate && c.DateOfExpense <= endDate);
            
            var regularEducation = 0m;
            var higherEducation = 0m;
            
            foreach (var claim in educationClaims)
            {
                // Check if it's higher education based on course duration (>6 months) and amount (>₹10,000)
                var isHigherEducation = claim.CourseStartDate.HasValue && claim.CourseEndDate.HasValue &&
                                       (claim.CourseEndDate.Value - claim.CourseStartDate.Value).Days > 180 &&
                                       claim.Amount > 10000m;
                
                if (isHigherEducation)
                    higherEducation += claim.Amount;
                else
                    regularEducation += claim.Amount;
            }
            
            return (regularEducation, higherEducation);
        }
        
        private async Task<decimal> GetAnnualHigherEducationUsage(int employeeId, int year)
        {
            var allClaims = await _unitOfWork.ExpenseClaimRepository.GetAllAsync();
            var yearStart = new DateTime(year, 1, 1);
            var yearEnd = new DateTime(year, 12, 31);
            
            var educationClaims = allClaims.Where(c => c.EmployeeId == employeeId && 
                                                     c.ClaimType == ClaimType.Education &&
                                                     (c.Status == RequestStatus.Approved || c.PaymentStatus == ClaimPaymentStatus.Paid) &&
                                                     c.DateOfExpense >= yearStart && c.DateOfExpense <= yearEnd);
            
            var higherEducationUsed = 0m;
            foreach (var claim in educationClaims)
            {
                // Check if it's higher education
                var isHigherEducation = claim.CourseStartDate.HasValue && claim.CourseEndDate.HasValue &&
                                       (claim.CourseEndDate.Value - claim.CourseStartDate.Value).Days > 180 &&
                                       claim.Amount > 10000m;
                
                if (isHigherEducation)
                    higherEducationUsed += claim.Amount;
            }
            
            return higherEducationUsed;
        }

        private int CalculateWorkingDays(DateTime startDate, DateTime endDate)
        {
            int workingDays = 0;
            for (var date = startDate; date <= endDate; date = date.AddDays(1))
            {
                if (date.DayOfWeek != DayOfWeek.Saturday && date.DayOfWeek != DayOfWeek.Sunday)
                    workingDays++;
            }
            return workingDays;
        }

        private decimal CalculatePerformanceBonus(decimal baseSalary, decimal? performanceScore)
        {
            if (!performanceScore.HasValue) return 0;

            return performanceScore.Value switch
            {
                >= 4.5m => baseSalary * 0.15m, // 15% bonus for excellent performance
                >= 4.0m => baseSalary * 0.10m, // 10% bonus for good performance
                >= 3.5m => baseSalary * 0.05m, // 5% bonus for satisfactory performance
                _ => 0 // No bonus for below average performance
            };
        }

        private decimal GetDefaultSalaryByRole(Employee employee)
        {
            // Get user role to determine salary
            var allUsers = _unitOfWork.UserRepository.GetAllAsync().Result;
            var user = allUsers.FirstOrDefault(u => u.EmployeeId == employee.EmployeeId);
            
            return user?.Role switch
            {
                UserRole.Admin => 120000m,     // ₹1,20,000 for Admin
                UserRole.HR => 80000m,         // ₹80,000 for HR
                UserRole.Manager => 100000m,   // ₹1,00,000 for Manager
                UserRole.Employee => 60000m,   // ₹60,000 for Employee
                _ => 50000m                     // Default ₹50,000
            };
        }

        public async Task<PayrollRecordDto> GetEmployeePayrollAsync(int employeeId, DateTime payPeriodStart, DateTime payPeriodEnd)
        {
            var payroll = await _unitOfWork.PayrollRepository.GetPayrollByEmployeeAndPeriodAsync(employeeId, payPeriodStart, payPeriodEnd);
            if (payroll == null) throw new KeyNotFoundException("Payroll record not found");
            return _mapper.Map<PayrollRecordDto>(payroll);
        }

        public async Task<IEnumerable<PayrollRecordDto>> GetEmployeePayrollHistoryAsync(int employeeId)
        {
            var payrolls = await _unitOfWork.PayrollRepository.GetPayrollByEmployeeIdAsync(employeeId);
            return _mapper.Map<IEnumerable<PayrollRecordDto>>(payrolls);
        }

        public async Task<PayrollSummaryDto> GetPayrollSummaryAsync(DateTime payPeriodStart, DateTime payPeriodEnd)
        {
            var payrolls = await _unitOfWork.PayrollRepository.GetPayrollByPeriodAsync(payPeriodStart, payPeriodEnd);
            var payrollList = payrolls.ToList();

            return new PayrollSummaryDto
            {
                TotalEmployees = payrollList.Count,
                TotalGrossEarnings = payrollList.Sum(p => p.GrossEarnings),
                TotalDeductions = payrollList.Sum(p => p.TotalDeductions),
                TotalNetPay = payrollList.Sum(p => p.NetPay),
                PayPeriodStart = payPeriodStart,
                PayPeriodEnd = payPeriodEnd,
                PayrollRecords = _mapper.Map<List<PayrollRecordDto>>(payrollList)
            };
        }

        public async Task<PayrollRecordDto> ProcessPayrollAsync(int payrollRecordId)
        {
            var payroll = await _unitOfWork.PayrollRepository.GetByIdAsync(payrollRecordId);
            if (payroll == null) throw new KeyNotFoundException("Payroll record not found");

            payroll.IsProcessed = true;
            _unitOfWork.PayrollRepository.Update(payroll);
            await _unitOfWork.SaveChangesAsync();

            // Send notifications when payroll is processed
            await SendPayrollNotificationsAsync(payroll);

            return _mapper.Map<PayrollRecordDto>(payroll);
        }

        public async Task<IEnumerable<PayrollRecordDto>> GetUnprocessedPayrollsAsync()
        {
            var payrolls = await _unitOfWork.PayrollRepository.GetUnprocessedPayrollsAsync();
            return _mapper.Map<IEnumerable<PayrollRecordDto>>(payrolls);
        }

        public async Task<IEnumerable<PayrollRecordDto>> GetProcessedPayrollsAsync(DateTime payPeriodStart, DateTime payPeriodEnd)
        {
            var payrolls = await _unitOfWork.PayrollRepository.GetPayrollByPeriodAsync(payPeriodStart, payPeriodEnd);
            var processedPayrolls = payrolls.Where(p => p.IsProcessed);
            return _mapper.Map<IEnumerable<PayrollRecordDto>>(processedPayrolls);
        }

        private async Task SendPayrollNotificationsAsync(PayrollRecord payroll)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(payroll.EmployeeId);
            if (employee == null) return;

            // Send in-app notification
            await _communicationService.CreateSystemNotificationAsync(1, new CreateCommunicationDto
            {
                Type = CommunicationType.Notification,
                Subject = "Salary Processed - Payment Initiated",
                Content = $"Your salary for {payroll.PayPeriodStart:MMM yyyy} has been processed. Net Pay: ₹{payroll.NetPay:N2}. Payment will be credited to your account shortly.",
                RecipientIds = new List<int> { payroll.EmployeeId }
            });

            // Send email notification
            var emailSubject = $"Salary Processed - {payroll.PayPeriodStart:MMM yyyy}";
            var emailBody = GeneratePayslipEmailBody(payroll, employee);
            
            try
            {
                await _emailService.SendEmailAsync(employee.Email, emailSubject, emailBody);
            }
            catch (Exception ex)
            {
                // Log email failure but don't break the payroll process
                Console.WriteLine($"Failed to send payroll email to {employee.Email}: {ex.Message}");
            }
        }

        private string GeneratePayslipEmailBody(PayrollRecord payroll, Employee employee)
        {
            return $@"
                <html>
                <body style='font-family: Arial, sans-serif;'>
                    <h2>Payslip for {payroll.PayPeriodStart:MMMM yyyy}</h2>
                    <p>Dear {employee.FirstName} {employee.LastName},</p>
                    <p>Your salary for the period {payroll.PayPeriodStart:dd MMM yyyy} to {payroll.PayPeriodEnd:dd MMM yyyy} has been processed.</p>
                    
                    <table border='1' style='border-collapse: collapse; width: 100%; margin: 20px 0;'>
                        <tr style='background-color: #f2f2f2;'>
                            <th style='padding: 10px; text-align: left;'>Earnings</th>
                            <th style='padding: 10px; text-align: right;'>Amount (₹)</th>
                        </tr>
                        <tr><td style='padding: 8px;'>Base Salary ({payroll.ActualWorkingDays}/{payroll.WorkingDaysInPeriod} days)</td><td style='padding: 8px; text-align: right;'>{payroll.BaseSalary * payroll.ActualWorkingDays / payroll.WorkingDaysInPeriod:N2}</td></tr>
                        {(payroll.OvertimePay > 0 ? $"<tr><td style='padding: 8px;'>Overtime Pay ({payroll.OvertimeHours} hrs)</td><td style='padding: 8px; text-align: right;'>{payroll.OvertimePay:N2}</td></tr>" : "")}
                        {(payroll.PerformanceBonus > 0 ? $"<tr><td style='padding: 8px;'>Performance Bonus</td><td style='padding: 8px; text-align: right;'>{payroll.PerformanceBonus:N2}</td></tr>" : "")}
                        {(payroll.ExpenseReimbursements > 0 ? $"<tr><td style='padding: 8px;'>Tax-Free Reimbursements</td><td style='padding: 8px; text-align: right;'>{payroll.ExpenseReimbursements:N2}</td></tr>" : "")}
                        {(payroll.TransportAllowance > 0 ? $"<tr><td style='padding: 8px;'>Travel Allowance/Claims</td><td style='padding: 8px; text-align: right;'>{payroll.TransportAllowance:N2}</td></tr>" : "")}
                        {(payroll.MedicalAllowance > 0 ? $"<tr><td style='padding: 8px;'>Taxable Claims/Allowances</td><td style='padding: 8px; text-align: right;'>{payroll.MedicalAllowance:N2}</td></tr>" : "")}
                        <tr style='background-color: #e8f5e8; font-weight: bold;'>
                            <td style='padding: 8px;'>Gross Earnings</td>
                            <td style='padding: 8px; text-align: right;'>{payroll.GrossEarnings:N2}</td>
                        </tr>
                    </table>

                    <table border='1' style='border-collapse: collapse; width: 100%; margin: 20px 0;'>
                        <tr style='background-color: #f2f2f2;'>
                            <th style='padding: 10px; text-align: left;'>Deductions</th>
                            <th style='padding: 10px; text-align: right;'>Amount (₹)</th>
                        </tr>
                        <tr><td style='padding: 8px;'>Tax Deduction</td><td style='padding: 8px; text-align: right;'>{payroll.TaxDeduction:N2}</td></tr>
                        <tr><td style='padding: 8px;'>PF Deduction</td><td style='padding: 8px; text-align: right;'>{payroll.PFDeduction:N2}</td></tr>
                        <tr><td style='padding: 8px;'>ESI Deduction</td><td style='padding: 8px; text-align: right;'>{payroll.ESIDeduction:N2}</td></tr>
                        {(payroll.LeaveDeduction > 0 ? $"<tr><td style='padding: 8px;'>Leave Deduction ({payroll.UnpaidLeaveDays} days)</td><td style='padding: 8px; text-align: right;'>{payroll.LeaveDeduction:N2}</td></tr>" : "")}
                        {(payroll.OtherDeductions > 0 ? $"<tr><td style='padding: 8px;'>Absent Days Deduction</td><td style='padding: 8px; text-align: right;'>{payroll.OtherDeductions:N2}</td></tr>" : "")}
                        <tr style='background-color: #ffe8e8; font-weight: bold;'>
                            <td style='padding: 8px;'>Total Deductions</td>
                            <td style='padding: 8px; text-align: right;'>{payroll.TotalDeductions:N2}</td>
                        </tr>
                    </table>

                    <table border='1' style='border-collapse: collapse; width: 100%; margin: 20px 0;'>
                        <tr style='background-color: #d4edda; font-weight: bold; font-size: 18px;'>
                            <td style='padding: 15px;'>NET PAY</td>
                            <td style='padding: 15px; text-align: right;'>₹{payroll.NetPay:N2}</td>
                        </tr>
                    </table>

                    <p><strong>Attendance Summary:</strong></p>
                    <ul>
                        <li>Working Days: {payroll.WorkingDaysInPeriod}</li>
                        <li>Actual Working Days: {payroll.ActualWorkingDays}</li>
                        <li>Attendance: {payroll.AttendancePercentage:F1}%</li>
                        {(payroll.PaidLeaveDays > 0 ? $"<li>Paid Leave Days: {payroll.PaidLeaveDays}</li>" : "")}
                        {(payroll.UnpaidLeaveDays > 0 ? $"<li>Unpaid Leave Days: {payroll.UnpaidLeaveDays}</li>" : "")}
                    </ul>

                    <p>The amount will be credited to your registered bank account within 2-3 business days.</p>
                    <p>For any queries, please contact HR.</p>
                    
                    <p>Best regards,<br/>HR Team</p>
                </body>
                </html>";
        }
    }
}