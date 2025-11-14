using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class LeaveRequestService : ILeaveRequestService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly NotificationService _notificationService;

        public LeaveRequestService(IUnitOfWork unitOfWork, IMapper mapper, NotificationService notificationService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _notificationService = notificationService;
        }

        public async Task<LeaveRequestDto> CreateLeaveRequestAsync(int employeeId, CreateLeaveRequestDto createDto)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
            if (employee == null)
                throw new KeyNotFoundException(ErrorMessages.EmployeeNotFound);

            var requestingUser = await _unitOfWork.UserRepository.GetUserByEmployeeIdAsync(employeeId);
            
            // Determine approver based on role
            int? approverId = null;
            if (requestingUser.Role == UserRole.Employee)
            {
                approverId = employee.ManagerId; // Employee -> Manager
            }
            else if (requestingUser.Role == UserRole.Manager)
            {
                // Manager -> Admin (find first admin)
                var adminUsers = await _unitOfWork.UserRepository.GetUsersByRoleAsync(UserRole.Admin);
                approverId = adminUsers.FirstOrDefault()?.EmployeeId;
            }
            else if (requestingUser.Role == UserRole.HR)
            {
                // HR -> Admin (find first admin)
                var adminUsers = await _unitOfWork.UserRepository.GetUsersByRoleAsync(UserRole.Admin);
                approverId = adminUsers.FirstOrDefault()?.EmployeeId;
            }

            var leaveRequest = new LeaveRequest
            {
                EmployeeId = employeeId,
                StartDate = createDto.StartDate,
                EndDate = createDto.EndDate,
                LeaveType = createDto.LeaveType,
                Status = RequestStatus.Pending,
                ApproverId = approverId
            };

            await _unitOfWork.LeaveRequestRepository.AddAsync(leaveRequest);
            await _unitOfWork.SaveAsync();

            // Reload with includes to ensure proper mapping
            leaveRequest.Employee = employee;
            if (leaveRequest.ApproverId.HasValue)
            {
                var approver = await _unitOfWork.EmployeeRepository.GetByIdAsync(leaveRequest.ApproverId.Value);
                leaveRequest.Approver = approver;
                await _notificationService.NotifyLeaveRequestSubmitted(leaveRequest, employee, approver);
            }

            return _mapper.Map<LeaveRequestDto>(leaveRequest);
        }

        public async Task<IEnumerable<LeaveRequestDto>> GetLeaveRequestsAsync(string userRole, int employeeId)
        {
            IEnumerable<LeaveRequest> leaveRequests;

            switch (userRole)
            {
                case UserRoles.HR:
                case UserRoles.Admin:
                    // HR and Admin see all requests
                    leaveRequests = await _unitOfWork.LeaveRequestRepository.GetAllWithIncludesAsync();
                    Console.WriteLine($"HR/Admin {employeeId} - Total requests: {leaveRequests.Count()}");
                    foreach (var req in leaveRequests)
                    {
                        Console.WriteLine($"Request {req.LeaveRequestId}: Employee={req.EmployeeId}, Status={req.Status}");
                    }
                    break;
                case UserRoles.Manager:
                    // Manager sees requests from their direct reports + their own requests
                    var managerRequests = await _unitOfWork.LeaveRequestRepository.GetByManagerIdAsync(employeeId);
                    var ownRequests = await _unitOfWork.LeaveRequestRepository.GetByEmployeeIdAsync(employeeId);
                    leaveRequests = managerRequests.Concat(ownRequests).Distinct();
                    break;
                case UserRoles.Employee:
                default:
                    // Employee sees only their own requests
                    leaveRequests = await _unitOfWork.LeaveRequestRepository.GetByEmployeeIdAsync(employeeId);
                    break;
            }

            return _mapper.Map<IEnumerable<LeaveRequestDto>>(leaveRequests);
        }

        public async Task<LeaveRequestDto> UpdateLeaveStatusAsync(int leaveRequestId, UpdateLeaveStatusDto updateDto, string userRole, int employeeId)
        {
            var leaveRequest = await _unitOfWork.LeaveRequestRepository.GetByIdAsync(leaveRequestId);
            if (leaveRequest == null)
                throw new KeyNotFoundException(ErrorMessages.LeaveRequestNotFound);

            var requestingEmployee = await _unitOfWork.EmployeeRepository.GetByIdAsync(leaveRequest.EmployeeId);
            var requestingUser = await _unitOfWork.UserRepository.GetUserByEmployeeIdAsync(leaveRequest.EmployeeId);

            // Two-level approval logic
            if (userRole == UserRoles.Manager)
            {
                // Manager can only approve their direct reports
                if (requestingEmployee?.ManagerId != employeeId)
                    throw new UnauthorizedAccessException(ErrorMessages.CanOnlyApproveDirectReports);
                
                // Manager approval moves to ManagerApproved (needs HR approval) or Rejected
                if (updateDto.Status == RequestStatus.Approved)
                {
                    leaveRequest.Status = RequestStatus.ManagerApproved; // Needs HR approval
                    Console.WriteLine($"Manager approved request {leaveRequestId}, status now: ManagerApproved");
                }
                else
                {
                    leaveRequest.Status = updateDto.Status; // Rejected
                }
            }
            else if (userRole == UserRoles.HR)
            {
                // HR can approve any request that is in ManagerApproved status
                if (leaveRequest.Status != RequestStatus.ManagerApproved && updateDto.Status == RequestStatus.Approved)
                    throw new UnauthorizedAccessException("Request must be manager/admin approved first");
                
                leaveRequest.Status = updateDto.Status; // HR final decision
                Console.WriteLine($"HR processed request {leaveRequestId}, new status: {updateDto.Status}");
            }
            else if (userRole == UserRoles.Admin)
            {
                // Admin can set any status directly (for testing and override purposes)
                leaveRequest.Status = updateDto.Status;
                Console.WriteLine($"Admin set request {leaveRequestId} status to: {updateDto.Status}");
            }
            else
            {
                throw new UnauthorizedAccessException(ErrorMessages.InsufficientPermissions);
            }

            _unitOfWork.LeaveRequestRepository.Update(leaveRequest);
            await _unitOfWork.SaveAsync();

            // Reload with includes for proper mapping
            var updatedRequest = await _unitOfWork.LeaveRequestRepository.GetByIdAsync(leaveRequestId);
            
            // Load navigation properties
            updatedRequest.Employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(updatedRequest.EmployeeId);
            if (updatedRequest.ApproverId.HasValue)
            {
                updatedRequest.Approver = await _unitOfWork.EmployeeRepository.GetByIdAsync(updatedRequest.ApproverId.Value);
            }

            // Send notifications
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(leaveRequest.EmployeeId);
            var approver = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
            await _notificationService.NotifyLeaveRequestProcessed(leaveRequest, employee, approver, leaveRequest.Status.ToString());

            return _mapper.Map<LeaveRequestDto>(updatedRequest);
        }

        public async Task<LeaveRequestDto> UpdateLeaveRequestAsync(int leaveRequestId, CreateLeaveRequestDto updateDto, int employeeId)
        {
            var leaveRequest = await _unitOfWork.LeaveRequestRepository.GetByIdAsync(leaveRequestId);
            if (leaveRequest == null)
                throw new KeyNotFoundException(ErrorMessages.LeaveRequestNotFound);

            // Only allow updates if request is still pending and belongs to the employee
            if (leaveRequest.EmployeeId != employeeId)
                throw new UnauthorizedAccessException("Can only update your own leave requests");
            
            if (leaveRequest.Status != RequestStatus.Pending)
                throw new InvalidOperationException("Can only update pending leave requests");

            leaveRequest.StartDate = updateDto.StartDate;
            leaveRequest.EndDate = updateDto.EndDate;
            leaveRequest.LeaveType = updateDto.LeaveType;

            _unitOfWork.LeaveRequestRepository.Update(leaveRequest);
            await _unitOfWork.SaveAsync();

            // Reload with includes for proper mapping
            var updatedRequest = await _unitOfWork.LeaveRequestRepository.GetByEmployeeIdAsync(employeeId);
            var specificRequest = updatedRequest.FirstOrDefault(r => r.LeaveRequestId == leaveRequestId);
            
            return _mapper.Map<LeaveRequestDto>(specificRequest ?? leaveRequest);
        }

        public async Task<bool> DeleteLeaveRequestAsync(int leaveRequestId, int employeeId)
        {
            var leaveRequest = await _unitOfWork.LeaveRequestRepository.GetByIdAsync(leaveRequestId);
            if (leaveRequest == null)
                throw new KeyNotFoundException(ErrorMessages.LeaveRequestNotFound);

            // Only allow deletion if request is still pending and belongs to the employee
            if (leaveRequest.EmployeeId != employeeId)
                throw new UnauthorizedAccessException("Can only delete your own leave requests");
            
            if (leaveRequest.Status != RequestStatus.Pending)
                throw new InvalidOperationException("Can only delete pending leave requests");

            _unitOfWork.LeaveRequestRepository.Delete(leaveRequest);
            await _unitOfWork.SaveAsync();

            return true;
        }
    }
}