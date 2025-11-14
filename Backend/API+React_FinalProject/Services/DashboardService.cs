using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models.Enums;
using API_React_FinalProject.Services;

namespace API_React_FinalProject.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly IUnitOfWork _unitOfWork;

        public DashboardService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<AdminStatsDto> GetAdminStatsAsync()
        {
            var employees = await _unitOfWork.EmployeeRepository.GetAllAsync();
            var projects = await _unitOfWork.ProjectRepository.GetAllAsync();
            var leaves = await _unitOfWork.LeaveRequestRepository.GetAllAsync();
            var expenses = await _unitOfWork.ExpenseClaimRepository.GetAllAsync();
            var attendance = await _unitOfWork.AttendanceRepository.GetAllAsync();
            var resignations = await _unitOfWork.ResignationRequestRepository.GetAllAsync();
            var reviews = await _unitOfWork.PerformanceReviewRepository.GetAllAsync();

            var today = DateTime.Today;
            var currentMonth = new DateTime(today.Year, today.Month, 1);

            return new AdminStatsDto
            {
                TotalEmployees = employees.Count(e => e.Status == EmployeeStatus.Active),
                ActiveProjects = projects.Count(p => p.Status == ProjectStatus.Active),
                PendingLeaves = leaves.Count(l => l.Status == RequestStatus.Pending),
                PendingExpenses = expenses.Count(e => e.Status == RequestStatus.Pending),
                TodayAttendance = attendance.Count(a => a.CheckInTime.Date == today && a.CheckInTime != null),
                MonthlyPayroll = employees.Where(e => e.Status == EmployeeStatus.Active).Sum(e => e.BaseSalary ?? 0),
                PendingResignations = resignations.Count(r => r.Status == RequestStatus.Pending),
                PerformanceReviews = reviews.Count(r => r.ReviewDate >= currentMonth)
            };
        }

        public async Task<HRStatsDto> GetHRStatsAsync()
        {
            var employees = await _unitOfWork.EmployeeRepository.GetAllAsync();
            var leaves = await _unitOfWork.LeaveRequestRepository.GetAllAsync();
            var resignations = await _unitOfWork.ResignationRequestRepository.GetAllAsync();
            var reviews = await _unitOfWork.PerformanceReviewRepository.GetAllAsync();

            var currentMonth = new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1);

            return new HRStatsDto
            {
                TotalEmployees = employees.Count(e => e.Status == EmployeeStatus.Active),
                PendingLeaves = leaves.Count(l => l.Status == RequestStatus.Pending),
                PendingResignations = resignations.Count(r => r.Status == RequestStatus.Pending),
                NewHires = employees.Count(e => e.DateOfJoining >= currentMonth),
                PerformanceReviews = reviews.Count(r => r.ReviewDate >= currentMonth),
                OffboardingProcesses = employees.Count(e => e.Status == EmployeeStatus.Resigned || e.Status == EmployeeStatus.Terminated)
            };
        }

        public async Task<ManagerStatsDto> GetManagerStatsAsync(int managerId)
        {
            var employees = await _unitOfWork.EmployeeRepository.GetAllAsync();
            var projects = await _unitOfWork.ProjectRepository.GetAllAsync();
            var leaves = await _unitOfWork.LeaveRequestRepository.GetAllAsync();
            var expenses = await _unitOfWork.ExpenseClaimRepository.GetAllAsync();
            var attendance = await _unitOfWork.AttendanceRepository.GetAllAsync();
            var reviews = await _unitOfWork.PerformanceReviewRepository.GetAllAsync();

            var teamMembers = employees.Where(e => e.ManagerId == managerId && e.Status == EmployeeStatus.Active).ToList();
            var teamMemberIds = teamMembers.Select(e => e.EmployeeId).ToList();
            var today = DateTime.Today;

            return new ManagerStatsDto
            {
                TeamMembers = teamMembers.Count,
                ActiveProjects = projects.Count(p => p.Status == ProjectStatus.Active && (teamMemberIds.Contains(p.ProjectManagerId ?? 0) || p.ProjectManagerId == managerId)),
                PendingLeaves = leaves.Count(l => l.Status == RequestStatus.Pending && teamMemberIds.Contains(l.EmployeeId)),
                TeamAttendance = attendance.Count(a => a.CheckInTime.Date == today && teamMemberIds.Contains(a.EmployeeId) && a.CheckInTime != null),
                PendingExpenses = expenses.Count(e => e.Status == RequestStatus.Pending && teamMemberIds.Contains(e.EmployeeId)),
                PerformanceReviews = reviews.Count(r => teamMemberIds.Contains(r.EmployeeId))
            };
        }
    }
}