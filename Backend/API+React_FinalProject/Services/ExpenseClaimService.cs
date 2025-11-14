using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class ExpenseClaimService : IExpenseClaimService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly ICommunicationService _communicationService;

        private readonly Dictionary<ClaimType, decimal> _claimLimits = new()
        {
            { ClaimType.Medical, 50000m },
            { ClaimType.Travel, 25000m },
            { ClaimType.Education, 100000m },
            { ClaimType.Miscellaneous, 10000m }
        };

        public ExpenseClaimService(IUnitOfWork unitOfWork, IMapper mapper, ICommunicationService communicationService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _communicationService = communicationService;
        }

        public async Task<MedicalClaimResponseDto> CreateMedicalClaimAsync(CreateMedicalClaimDto createDto, int employeeId)
        {
            var claim = await CreateClaimInternalAsync(createDto, employeeId, c =>
            {
                c.PatientName = createDto.PatientName;
                c.HospitalName = createDto.HospitalName;
                c.TreatmentType = createDto.TreatmentType;
            });
            return _mapper.Map<MedicalClaimResponseDto>(claim);
        }

        public async Task<TravelClaimResponseDto> CreateTravelClaimAsync(CreateTravelClaimDto createDto, int employeeId)
        {
            var claim = await CreateClaimInternalAsync(createDto, employeeId, c =>
            {
                c.FromLocation = createDto.FromLocation;
                c.ToLocation = createDto.ToLocation;
                c.TravelPurpose = createDto.TravelPurpose;
                c.TransportMode = createDto.TransportMode;
            });
            return _mapper.Map<TravelClaimResponseDto>(claim);
        }

        public async Task<EducationClaimResponseDto> CreateEducationClaimAsync(CreateEducationClaimDto createDto, int employeeId)
        {
            var claim = await CreateClaimInternalAsync(createDto, employeeId, c =>
            {
                c.CourseName = createDto.CourseName;
                c.InstituteName = createDto.InstituteName;
                c.CourseStartDate = createDto.CourseStartDate;
                c.CourseEndDate = createDto.CourseEndDate;
            });
            return _mapper.Map<EducationClaimResponseDto>(claim);
        }

        public async Task<MiscellaneousClaimResponseDto> CreateMiscellaneousClaimAsync(CreateMiscellaneousClaimDto createDto, int employeeId)
        {
            var claim = await CreateClaimInternalAsync(createDto, employeeId, c =>
            {
                c.ExpenseDescription = createDto.ExpenseDescription;
                c.Justification = createDto.Justification;
            });
            return _mapper.Map<MiscellaneousClaimResponseDto>(claim);
        }

        private async Task<ExpenseClaim> CreateClaimInternalAsync(BaseExpenseClaimDto createDto, int employeeId, Action<ExpenseClaim> setSpecificFields)
        {
            if (createDto.Amount > _claimLimits[createDto.ClaimType])
                throw new InvalidOperationException($"Amount exceeds limit for {createDto.ClaimType} claims (Max: {_claimLimits[createDto.ClaimType]:C})");

            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
            if (employee?.ManagerId == null)
                throw new InvalidOperationException(ErrorMessages.EmployeeMustHaveManager);

            byte[] documentBytes;
            using (var memoryStream = new MemoryStream())
            {
                await createDto.ClaimDocument.CopyToAsync(memoryStream);
                documentBytes = memoryStream.ToArray();
            }

            var expenseClaim = new ExpenseClaim
            {
                EmployeeId = employeeId,
                ClaimType = createDto.ClaimType,
                Amount = createDto.Amount,
                DateOfExpense = createDto.DateOfExpense,
                ClaimDocument = documentBytes,
                Status = RequestStatus.Pending,
                PaymentStatus = ClaimPaymentStatus.Pending,
                ApproverId = employee.ManagerId.Value,
                CreatedAt = DateTime.UtcNow
            };

            setSpecificFields(expenseClaim);

            await _unitOfWork.ExpenseClaimRepository.AddAsync(expenseClaim);
            await _unitOfWork.SaveChangesAsync();

            // Load the approver information
            var approver = await _unitOfWork.EmployeeRepository.GetByIdAsync(employee.ManagerId.Value);
            expenseClaim.Employee = employee;
            expenseClaim.Approver = approver;

            await _communicationService.CreateSystemNotificationAsync(employeeId, new CreateCommunicationDto
            {
                Type = CommunicationType.Notification,
                Subject = "New Expense Claim Pending Approval",
                Content = $"Employee {employee.FirstName} {employee.LastName} has submitted a {createDto.ClaimType} expense claim for {createDto.Amount:C} requiring your approval.",
                RecipientIds = new List<int> { employee.ManagerId.Value }
            });

            return expenseClaim;
        }

        public async Task<IEnumerable<object>> GetEmployeeClaimsAsync(int employeeId)
        {
            var claims = await _unitOfWork.ExpenseClaimRepository.GetClaimsByEmployeeIdAsync(employeeId);
            var result = new List<object>();
            
            foreach (var claim in claims)
            {
                switch (claim.ClaimType)
                {
                    case ClaimType.Medical:
                        result.Add(_mapper.Map<MedicalClaimResponseDto>(claim));
                        break;
                    case ClaimType.Travel:
                        result.Add(_mapper.Map<TravelClaimResponseDto>(claim));
                        break;
                    case ClaimType.Education:
                        result.Add(_mapper.Map<EducationClaimResponseDto>(claim));
                        break;
                    case ClaimType.Miscellaneous:
                        result.Add(_mapper.Map<MiscellaneousClaimResponseDto>(claim));
                        break;
                }
            }
            
            return result;
        }

        public async Task<IEnumerable<object>> GetPendingClaimsForManagerAsync(int managerId)
        {
            var claims = await _unitOfWork.ExpenseClaimRepository.GetClaimsByApproverIdAsync(managerId);
            var result = new List<object>();
            
            foreach (var claim in claims)
            {
                switch (claim.ClaimType)
                {
                    case ClaimType.Medical:
                        result.Add(_mapper.Map<MedicalClaimResponseDto>(claim));
                        break;
                    case ClaimType.Travel:
                        result.Add(_mapper.Map<TravelClaimResponseDto>(claim));
                        break;
                    case ClaimType.Education:
                        result.Add(_mapper.Map<EducationClaimResponseDto>(claim));
                        break;
                    case ClaimType.Miscellaneous:
                        result.Add(_mapper.Map<MiscellaneousClaimResponseDto>(claim));
                        break;
                }
            }
            
            return result;
        }

        public async Task<IEnumerable<object>> GetPendingClaimsForHRAsync()
        {
            var claims = await _unitOfWork.ExpenseClaimRepository.GetPendingClaimsForHRAsync();
            var result = new List<object>();
            
            foreach (var claim in claims)
            {
                switch (claim.ClaimType)
                {
                    case ClaimType.Medical:
                        result.Add(_mapper.Map<MedicalClaimResponseDto>(claim));
                        break;
                    case ClaimType.Travel:
                        result.Add(_mapper.Map<TravelClaimResponseDto>(claim));
                        break;
                    case ClaimType.Education:
                        result.Add(_mapper.Map<EducationClaimResponseDto>(claim));
                        break;
                    case ClaimType.Miscellaneous:
                        result.Add(_mapper.Map<MiscellaneousClaimResponseDto>(claim));
                        break;
                }
            }
            
            return result;
        }

        public async Task<object> ApproveOrRejectClaimAsync(int expenseClaimId, ApproveExpenseClaimDto approveDto, int approverId)
        {
            var claim = await _unitOfWork.ExpenseClaimRepository.GetByIdAsync(expenseClaimId);
            if (claim == null) throw new KeyNotFoundException(ErrorMessages.ClaimNotFound);
            
            var approver = await _unitOfWork.UserRepository.GetUserByEmployeeIdAsync(approverId);
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(claim.EmployeeId);
            
            // Authorization logic: Manager/HR can approve employee claims, Admin can approve Manager/HR claims
            bool canApprove = false;
            if (approver.Role == UserRole.Admin)
            {
                canApprove = true; // Admin can approve any claim
            }
            else if (approver.Role == UserRole.Manager || approver.Role == UserRole.HR)
            {
                var claimEmployee = await _unitOfWork.UserRepository.GetUserByEmployeeIdAsync(claim.EmployeeId);
                canApprove = claimEmployee.Role == UserRole.Employee; // Manager/HR can only approve employee claims
            }
            
            if (!canApprove)
                throw new UnauthorizedAccessException(ErrorMessages.NotAuthorizedToApproveClaim);

            claim.Status = approveDto.Status;
            claim.ManagerNotes = approveDto.ManagerNotes;
            claim.ApproverId = approverId;
            
            // Payment status remains Pending until HR processes it
            // Only rejected claims should have payment status updated
            if (approveDto.Status == RequestStatus.Rejected)
                claim.PaymentStatus = ClaimPaymentStatus.Pending; // Keep as Pending for rejected claims

            _unitOfWork.ExpenseClaimRepository.Update(claim);
            await _unitOfWork.SaveChangesAsync();

            if (approveDto.Status == RequestStatus.Approved)
            {
                var hrUsers = await _unitOfWork.UserRepository.GetUsersByRoleAsync(UserRole.HR);
                var adminUsers = await _unitOfWork.UserRepository.GetUsersByRoleAsync(UserRole.Admin);
                var hrAdminIds = hrUsers.Concat(adminUsers).Select(u => u.EmployeeId).ToList();

                await _communicationService.CreateSystemNotificationAsync(approverId, new CreateCommunicationDto
                {
                    Type = CommunicationType.Notification,
                    Subject = "Expense Claim Approved - Payment Required",
                    Content = $"Expense claim #{expenseClaimId} for {claim.Amount:C} has been approved and requires payment processing.",
                    RecipientIds = hrAdminIds
                });
            }

            await _communicationService.CreateSystemNotificationAsync(approverId, new CreateCommunicationDto
            {
                Type = CommunicationType.Notification,
                Subject = $"Expense Claim {approveDto.Status}",
                Content = $"Your {claim.ClaimType} expense claim for {claim.Amount:C} has been {approveDto.Status.ToString().ToLower()}. Manager Notes: {approveDto.ManagerNotes}",
                RecipientIds = new List<int> { claim.EmployeeId }
            });

            var updatedClaim = await _unitOfWork.ExpenseClaimRepository.GetByIdAsync(expenseClaimId);
            
            return claim.ClaimType switch
            {
                ClaimType.Medical => _mapper.Map<MedicalClaimResponseDto>(updatedClaim),
                ClaimType.Travel => _mapper.Map<TravelClaimResponseDto>(updatedClaim),
                ClaimType.Education => _mapper.Map<EducationClaimResponseDto>(updatedClaim),
                ClaimType.Miscellaneous => _mapper.Map<MiscellaneousClaimResponseDto>(updatedClaim),
                _ => _mapper.Map<ExpenseClaimDto>(updatedClaim)
            };
        }

        public async Task<object> UpdatePaymentStatusAsync(int expenseClaimId, UpdatePaymentStatusDto updateDto)
        {
            var claim = await _unitOfWork.ExpenseClaimRepository.GetByIdAsync(expenseClaimId);
            if (claim == null) throw new KeyNotFoundException(ErrorMessages.ClaimNotFound);

            claim.PaymentStatus = updateDto.PaymentStatus;
            _unitOfWork.ExpenseClaimRepository.Update(claim);
            await _unitOfWork.SaveChangesAsync();

            // Load employee and approver information
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(claim.EmployeeId);
            var approver = claim.ApproverId.HasValue ? await _unitOfWork.EmployeeRepository.GetByIdAsync(claim.ApproverId.Value) : null;
            claim.Employee = employee;
            claim.Approver = approver;

            if (updateDto.PaymentStatus == ClaimPaymentStatus.Paid)
            {
                var recipientIds = new List<int> { claim.EmployeeId };
                if (claim.ApproverId.HasValue) recipientIds.Add(claim.ApproverId.Value);

                await _communicationService.CreateSystemNotificationAsync(1, new CreateCommunicationDto
                {
                    Type = CommunicationType.Notification,
                    Subject = "Expense Claim Payment Processed",
                    Content = $"Payment for expense claim #{expenseClaimId} ({claim.Amount:C}) has been processed. Funds are on the way.",
                    RecipientIds = recipientIds
                });
            }

            return claim.ClaimType switch
            {
                ClaimType.Medical => _mapper.Map<MedicalClaimResponseDto>(claim),
                ClaimType.Travel => _mapper.Map<TravelClaimResponseDto>(claim),
                ClaimType.Education => _mapper.Map<EducationClaimResponseDto>(claim),
                ClaimType.Miscellaneous => _mapper.Map<MiscellaneousClaimResponseDto>(claim),
                _ => _mapper.Map<ExpenseClaimDto>(claim)
            };
        }

        public async Task<byte[]> GetClaimDocumentAsync(int expenseClaimId, int requesterId)
        {
            var claim = await _unitOfWork.ExpenseClaimRepository.GetByIdAsync(expenseClaimId);
            if (claim == null) throw new KeyNotFoundException(ErrorMessages.ClaimNotFound);

            var requester = await _unitOfWork.UserRepository.GetUserByEmployeeIdAsync(requesterId);
            bool canAccess = claim.EmployeeId == requesterId || 
                           claim.ApproverId == requesterId || 
                           requester.Role == UserRole.HR || 
                           requester.Role == UserRole.Admin;

            if (!canAccess) throw new UnauthorizedAccessException(ErrorMessages.NotAuthorizedToViewDocument);

            return await _unitOfWork.ExpenseClaimRepository.GetClaimDocumentAsync(expenseClaimId);
        }


    }
}