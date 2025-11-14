using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class OffboardingService : IOffboardingService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly ICommunicationService _communicationService;
        private readonly IEmailService _emailService;

        public OffboardingService(IUnitOfWork unitOfWork, IMapper mapper, ICommunicationService communicationService, IEmailService emailService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _communicationService = communicationService;
            _emailService = emailService;
        }

        public async Task<ResignationRequestDto> SubmitResignationAsync(SubmitResignationDto resignationDto, int employeeId)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
            if (employee == null) throw new KeyNotFoundException("Employee not found");

            if (employee.Status != EmployeeStatus.Active)
                throw new InvalidOperationException("Only active employees can submit resignation");

            var resignationRequest = new ResignationRequest
            {
                EmployeeId = employeeId,
                RequestedDate = DateTime.UtcNow,
                LastWorkingDay = resignationDto.LastWorkingDay,
                Reason = resignationDto.Reason,
                Notes = resignationDto.Notes,
                Status = RequestStatus.Pending
            };

            await _unitOfWork.ResignationRequestRepository.AddAsync(resignationRequest);
            await _unitOfWork.SaveAsync();
            
            // Send notification to HR
            var hrUsers = await _unitOfWork.UserRepository.GetUsersByRoleAsync(UserRole.HR);
            var adminUsers = await _unitOfWork.UserRepository.GetUsersByRoleAsync(UserRole.Admin);
            var hrAdminIds = hrUsers.Concat(adminUsers).Select(u => u.EmployeeId).ToList();

            await _communicationService.CreateSystemNotificationAsync(employeeId, new CreateCommunicationDto
            {
                Type = CommunicationType.Notification,
                Subject = "New Resignation Request Submitted",
                Content = $"Employee {employee.FirstName} {employee.LastName} has submitted a resignation request. Last working day: {resignationDto.LastWorkingDay:dd MMM yyyy}. Please review and process.",
                RecipientIds = hrAdminIds
            });

            // Send confirmation to employee
            await _communicationService.CreateSystemNotificationAsync(1, new CreateCommunicationDto
            {
                Type = CommunicationType.Notification,
                Subject = "Resignation Request Submitted",
                Content = $"Your resignation request has been submitted successfully. Last working day: {resignationDto.LastWorkingDay:dd MMM yyyy}. HR will review and contact you soon.",
                RecipientIds = new List<int> { employeeId }
            });

            return new ResignationRequestDto
            {
                ResignationRequestId = resignationRequest.ResignationRequestId,
                EmployeeId = employeeId,
                EmployeeName = $"{employee.FirstName} {employee.LastName}",
                RequestedDate = resignationRequest.RequestedDate,
                LastWorkingDay = resignationRequest.LastWorkingDay,
                Reason = resignationRequest.Reason,
                Notes = resignationRequest.Notes,
                Status = resignationRequest.Status
            };
        }

        public async Task<ResignationRequestDto> ProcessResignationRequestAsync(int resignationRequestId, RequestStatus status, string processingNotes, int processedBy)
        {
            var resignationRequest = await _unitOfWork.ResignationRequestRepository.GetByIdAsync(resignationRequestId);
            if (resignationRequest == null) throw new KeyNotFoundException("Resignation request not found");

            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(resignationRequest.EmployeeId);
            if (employee == null) throw new KeyNotFoundException("Employee not found");

            // Update resignation request
            resignationRequest.Status = status;
            resignationRequest.ProcessedBy = processedBy;
            resignationRequest.ProcessedDate = DateTime.UtcNow;
            resignationRequest.ProcessingNotes = processingNotes;

            _unitOfWork.ResignationRequestRepository.Update(resignationRequest);
            await _unitOfWork.SaveAsync();
            
            if (status == RequestStatus.Approved)
            {
                // Automatically initiate offboarding when resignation is approved
                var offboardingDto = new InitiateOffboardingDto
                {
                    EmployeeId = resignationRequest.EmployeeId,
                    OffboardingType = EmployeeStatus.Resigned,
                    LastWorkingDay = resignationRequest.LastWorkingDay,
                    Reason = "Resignation approved",
                    Notes = processingNotes,
                    CalculateFinalSettlement = true
                };
                
                await InitiateOffboardingAsync(offboardingDto, processedBy);
            }

            var processedByEmployee = await _unitOfWork.EmployeeRepository.GetByIdAsync(processedBy);

            return new ResignationRequestDto
            {
                ResignationRequestId = resignationRequest.ResignationRequestId,
                EmployeeId = resignationRequest.EmployeeId,
                EmployeeName = $"{employee.FirstName} {employee.LastName}",
                RequestedDate = resignationRequest.RequestedDate,
                LastWorkingDay = resignationRequest.LastWorkingDay,
                Reason = resignationRequest.Reason,
                Notes = resignationRequest.Notes,
                Status = resignationRequest.Status,
                ProcessedBy = processedBy,
                ProcessedByName = processedByEmployee != null ? $"{processedByEmployee.FirstName} {processedByEmployee.LastName}" : null,
                ProcessedDate = resignationRequest.ProcessedDate,
                ProcessingNotes = resignationRequest.ProcessingNotes
            };
        }

        public async Task<IEnumerable<ResignationRequestDto>> GetPendingResignationRequestsAsync()
        {
            var requests = await _unitOfWork.ResignationRequestRepository.GetPendingRequestsAsync();
            return requests.Select(r => new ResignationRequestDto
            {
                ResignationRequestId = r.ResignationRequestId,
                EmployeeId = r.EmployeeId,
                EmployeeName = $"{r.Employee.FirstName} {r.Employee.LastName}",
                RequestedDate = r.RequestedDate,
                LastWorkingDay = r.LastWorkingDay,
                Reason = r.Reason,
                Notes = r.Notes,
                Status = r.Status,
                ProcessedBy = r.ProcessedBy,
                ProcessedByName = r.ProcessedByEmployee != null ? $"{r.ProcessedByEmployee.FirstName} {r.ProcessedByEmployee.LastName}" : null,
                ProcessedDate = r.ProcessedDate,
                ProcessingNotes = r.ProcessingNotes
            });
        }

        public async Task<IEnumerable<ResignationRequestDto>> GetEmployeeResignationRequestsAsync(int employeeId)
        {
            var requests = await _unitOfWork.ResignationRequestRepository.GetByEmployeeIdAsync(employeeId);
            return requests.Select(r => new ResignationRequestDto
            {
                ResignationRequestId = r.ResignationRequestId,
                EmployeeId = r.EmployeeId,
                EmployeeName = $"{r.Employee.FirstName} {r.Employee.LastName}",
                RequestedDate = r.RequestedDate,
                LastWorkingDay = r.LastWorkingDay,
                Reason = r.Reason,
                Notes = r.Notes,
                Status = r.Status,
                ProcessedBy = r.ProcessedBy,
                ProcessedByName = r.ProcessedByEmployee != null ? $"{r.ProcessedByEmployee.FirstName} {r.ProcessedByEmployee.LastName}" : null,
                ProcessedDate = r.ProcessedDate,
                ProcessingNotes = r.ProcessingNotes
            });
        }

        public async Task<ResignationRequestDto> GetResignationRequestAsync(int resignationRequestId)
        {
            // Simulated - would fetch from ResignationRequest repository
            return new ResignationRequestDto { ResignationRequestId = resignationRequestId };
        }

        public async Task<OffboardingResponseDto> InitiateOffboardingAsync(InitiateOffboardingDto offboardingDto, int initiatedBy)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(offboardingDto.EmployeeId);
            if (employee == null) throw new KeyNotFoundException("Employee not found");

            if (employee.Status == EmployeeStatus.Resigned || employee.Status == EmployeeStatus.Terminated)
                throw new InvalidOperationException("Employee is already in offboarding process");

            // Update employee status
            employee.Status = offboardingDto.OffboardingType;
            _unitOfWork.EmployeeRepository.Update(employee);

            // Calculate final settlement if requested
            FinalSettlementDto? finalSettlement = null;
            if (offboardingDto.CalculateFinalSettlement)
            {
                finalSettlement = await CalculateFinalSettlementAsync(offboardingDto.EmployeeId, offboardingDto.LastWorkingDay);
            }

            await _unitOfWork.SaveChangesAsync();

            // Send notifications
            await SendOffboardingNotificationsAsync(employee, offboardingDto, finalSettlement, initiatedBy);

            return new OffboardingResponseDto
            {
                EmployeeId = employee.EmployeeId,
                EmployeeName = $"{employee.FirstName} {employee.LastName}",
                Status = employee.Status,
                LastWorkingDay = offboardingDto.LastWorkingDay,
                Reason = offboardingDto.Reason,
                Notes = offboardingDto.Notes,
                ProcessedDate = DateTime.UtcNow,
                FinalSettlement = finalSettlement
            };
        }

        public async Task<FinalSettlementDto> CalculateFinalSettlementAsync(int employeeId, DateTime lastWorkingDay)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
            if (employee == null) throw new KeyNotFoundException("Employee not found");

            var baseSalary = employee.BaseSalary ?? 50000m;
            var dailySalary = baseSalary / 30; // Assuming 30 days per month

            // Calculate pending salary (from last pay date to last working day)
            var currentMonth = new DateTime(lastWorkingDay.Year, lastWorkingDay.Month, 1);
            var daysWorkedInMonth = lastWorkingDay.Day;
            var pendingSalary = dailySalary * daysWorkedInMonth;

            // Calculate unused leave encashment
            var unusedLeaveDays = await GetUnusedLeaveDays(employeeId);
            var leaveEncashment = unusedLeaveDays * dailySalary;

            // Get pending expense reimbursements
            var pendingExpenses = await GetPendingExpenseReimbursements(employeeId);

            // Calculate notice period deduction (if applicable)
            var noticePeriodDeduction = await CalculateNoticePeriodDeduction(employeeId, lastWorkingDay, dailySalary);

            // Calculate gross settlement (ensure non-negative)
            var grossSettlement = Math.Max(0, pendingSalary + leaveEncashment + pendingExpenses - noticePeriodDeduction);

            // Calculate tax deduction (10% on gross settlement, only if positive)
            var taxDeduction = grossSettlement > 0 ? grossSettlement * 0.10m : 0;

            // Calculate net settlement (ensure non-negative)
            var netSettlement = Math.Max(0, grossSettlement - taxDeduction);

            return new FinalSettlementDto
            {
                PendingSalary = pendingSalary,
                UnusedLeaveEncashment = leaveEncashment,
                PendingExpenseReimbursements = pendingExpenses,
                NoticePeriodDeduction = noticePeriodDeduction,
                OtherDeductions = 0,
                GrossFinalSettlement = grossSettlement,
                TaxDeduction = taxDeduction,
                NetFinalSettlement = netSettlement,
                UnusedLeaveDays = unusedLeaveDays,
                SettlementNotes = $"Final settlement calculated for last working day: {lastWorkingDay:dd MMM yyyy}"
            };
        }

        public async Task<IEnumerable<OffboardingResponseDto>> GetOffboardingRequestsAsync()
        {
            var allEmployees = await _unitOfWork.EmployeeRepository.GetAllAsync();
            var offboardingEmployees = allEmployees.Where(e => e.Status == EmployeeStatus.Resigned || e.Status == EmployeeStatus.Terminated);

            return offboardingEmployees.Select(e => new OffboardingResponseDto
            {
                EmployeeId = e.EmployeeId,
                EmployeeName = $"{e.FirstName} {e.LastName}",
                Status = e.Status,
                ProcessedDate = DateTime.UtcNow // This should ideally come from an offboarding record
            });
        }

        public async Task<OffboardingResponseDto> GetEmployeeOffboardingStatusAsync(int employeeId)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
            if (employee == null) throw new KeyNotFoundException("Employee not found");

            if (employee.Status != EmployeeStatus.Resigned && employee.Status != EmployeeStatus.Terminated)
                throw new KeyNotFoundException("Employee is not in offboarding process");

            return new OffboardingResponseDto
            {
                EmployeeId = employee.EmployeeId,
                EmployeeName = $"{employee.FirstName} {employee.LastName}",
                Status = employee.Status,
                ProcessedDate = DateTime.UtcNow
            };
        }

        private async Task<int> GetUnusedLeaveDays(int employeeId)
        {
            // Assuming 24 annual leave days per year, calculate unused leaves
            var currentYear = DateTime.Now.Year;
            var totalAnnualLeaves = 24;

            var allLeaves = await _unitOfWork.LeaveRequestRepository.GetAllAsync();
            var usedLeaves = allLeaves.Where(l => l.EmployeeId == employeeId && 
                                                l.Status == RequestStatus.Approved &&
                                                l.StartDate.Year == currentYear &&
                                                l.LeaveType == LeaveType.Annual)
                                    .Sum(l => (l.EndDate - l.StartDate).Days + 1);

            return Math.Max(0, totalAnnualLeaves - usedLeaves);
        }

        private async Task<decimal> GetPendingExpenseReimbursements(int employeeId)
        {
            var allClaims = await _unitOfWork.ExpenseClaimRepository.GetAllAsync();
            return allClaims.Where(c => c.EmployeeId == employeeId && 
                                      c.Status == RequestStatus.Approved &&
                                      c.PaymentStatus != ClaimPaymentStatus.Paid)
                          .Sum(c => c.Amount);
        }

        private async Task<decimal> CalculateNoticePeriodDeduction(int employeeId, DateTime lastWorkingDay, decimal dailySalary)
        {
            // Standard notice period is 30 days
            // If employee serves less than 30 days notice, deduct the shortfall
            var standardNoticePeriod = 30;
            var actualNoticeDays = (lastWorkingDay - DateTime.Now).Days;
            
            if (actualNoticeDays < standardNoticePeriod)
            {
                var shortfallDays = standardNoticePeriod - Math.Max(0, actualNoticeDays);
                return shortfallDays * dailySalary;
            }

            return 0;
        }

        private async Task SendOffboardingNotificationsAsync(Employee employee, InitiateOffboardingDto offboardingDto, FinalSettlementDto? settlement, int initiatedBy)
        {
            var statusText = offboardingDto.OffboardingType == EmployeeStatus.Resigned ? "resignation" : "termination";
            
            // Send notification to employee
            await _communicationService.CreateSystemNotificationAsync(initiatedBy, new CreateCommunicationDto
            {
                Type = CommunicationType.Notification,
                Subject = $"Offboarding Process Initiated - {statusText.ToUpper()}",
                Content = $"Your {statusText} has been processed. Last working day: {offboardingDto.LastWorkingDay:dd MMM yyyy}. " +
                         (settlement != null ? $"Final settlement amount: ₹{settlement.NetFinalSettlement:N2}. " : "") +
                         "HR will contact you regarding the exit process.",
                RecipientIds = new List<int> { employee.EmployeeId }
            });

            // Send notification to HR
            var hrUsers = await _unitOfWork.UserRepository.GetUsersByRoleAsync(UserRole.HR);
            var adminUsers = await _unitOfWork.UserRepository.GetUsersByRoleAsync(UserRole.Admin);
            var hrAdminIds = hrUsers.Concat(adminUsers).Select(u => u.EmployeeId).ToList();

            await _communicationService.CreateSystemNotificationAsync(initiatedBy, new CreateCommunicationDto
            {
                Type = CommunicationType.Notification,
                Subject = $"Employee Offboarding - {employee.FirstName} {employee.LastName}",
                Content = $"Employee {employee.FirstName} {employee.LastName} has been marked for {statusText}. " +
                         $"Last working day: {offboardingDto.LastWorkingDay:dd MMM yyyy}. " +
                         $"Reason: {offboardingDto.Reason}. Please initiate exit formalities.",
                RecipientIds = hrAdminIds
            });

            // Send email to employee
            var emailSubject = $"Offboarding Process - {statusText.ToUpper()}";
            var emailBody = GenerateOffboardingEmailBody(employee, offboardingDto, settlement);
            
            try
            {
                await _emailService.SendEmailAsync(employee.Email, emailSubject, emailBody);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Failed to send offboarding email to {employee.Email}: {ex.Message}");
            }
        }

        private string GenerateOffboardingEmailBody(Employee employee, InitiateOffboardingDto offboardingDto, FinalSettlementDto? settlement)
        {
            var statusText = offboardingDto.OffboardingType == EmployeeStatus.Resigned ? "resignation" : "termination";
            
            return $@"
                <html>
                <body style='font-family: Arial, sans-serif;'>
                    <h2>Offboarding Process - {statusText.ToUpper()}</h2>
                    <p>Dear {employee.FirstName} {employee.LastName},</p>
                    <p>This email confirms that your {statusText} has been processed in our system.</p>
                    
                    <div style='background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 5px;'>
                        <h3>Offboarding Details:</h3>
                        <ul>
                            <li><strong>Status:</strong> {offboardingDto.OffboardingType}</li>
                            <li><strong>Last Working Day:</strong> {offboardingDto.LastWorkingDay:dd MMMM yyyy}</li>
                            <li><strong>Reason:</strong> {offboardingDto.Reason}</li>
                            {(string.IsNullOrEmpty(offboardingDto.Notes) ? "" : $"<li><strong>Notes:</strong> {offboardingDto.Notes}</li>")}
                        </ul>
                    </div>

                    {(settlement != null ? $@"
                    <div style='background-color: #e8f5e8; padding: 20px; margin: 20px 0; border-radius: 5px;'>
                        <h3>Final Settlement Summary:</h3>
                        <table style='width: 100%; border-collapse: collapse;'>
                            <tr><td style='padding: 5px;'>Pending Salary:</td><td style='text-align: right; padding: 5px;'>₹{settlement.PendingSalary:N2}</td></tr>
                            <tr><td style='padding: 5px;'>Leave Encashment ({settlement.UnusedLeaveDays} days):</td><td style='text-align: right; padding: 5px;'>₹{settlement.UnusedLeaveEncashment:N2}</td></tr>
                            <tr><td style='padding: 5px;'>Pending Reimbursements:</td><td style='text-align: right; padding: 5px;'>₹{settlement.PendingExpenseReimbursements:N2}</td></tr>
                            {(settlement.NoticePeriodDeduction > 0 ? $"<tr><td style='padding: 5px;'>Notice Period Deduction:</td><td style='text-align: right; padding: 5px; color: red;'>-₹{settlement.NoticePeriodDeduction:N2}</td></tr>" : "")}
                            <tr style='border-top: 2px solid #333; font-weight: bold;'>
                                <td style='padding: 10px;'>Net Final Settlement:</td>
                                <td style='text-align: right; padding: 10px; font-size: 18px; color: green;'>₹{settlement.NetFinalSettlement:N2}</td>
                            </tr>
                        </table>
                    </div>" : "")}

                    <div style='background-color: #fff3cd; padding: 15px; margin: 20px 0; border-radius: 5px;'>
                        <h3>Next Steps:</h3>
                        <ul>
                            <li>HR will contact you to schedule an exit interview</li>
                            <li>Please return all company property (laptop, ID card, etc.)</li>
                            <li>Complete knowledge transfer with your team</li>
                            <li>Final settlement will be processed after completing exit formalities</li>
                        </ul>
                    </div>

                    <p>For any queries regarding your offboarding process, please contact HR.</p>
                    <p>Thank you for your contributions to the company.</p>
                    
                    <p>Best regards,<br/>HR Team</p>
                </body>
                </html>";
        }
    }
}