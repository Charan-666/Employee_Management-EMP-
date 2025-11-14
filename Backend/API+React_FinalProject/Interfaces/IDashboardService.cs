namespace API_React_FinalProject.Interfaces
{
    public interface IDashboardService
    {
        Task<AdminStatsDto> GetAdminStatsAsync();
        Task<HRStatsDto> GetHRStatsAsync();
        Task<ManagerStatsDto> GetManagerStatsAsync(int managerId);
    }

    public class AdminStatsDto
    {
        public int TotalEmployees { get; set; }
        public int ActiveProjects { get; set; }
        public int PendingLeaves { get; set; }
        public int PendingExpenses { get; set; }
        public int TodayAttendance { get; set; }
        public decimal MonthlyPayroll { get; set; }
        public int PendingResignations { get; set; }
        public int PerformanceReviews { get; set; }
    }

    public class HRStatsDto
    {
        public int TotalEmployees { get; set; }
        public int PendingLeaves { get; set; }
        public int PendingResignations { get; set; }
        public int NewHires { get; set; }
        public int PerformanceReviews { get; set; }
        public int OffboardingProcesses { get; set; }
    }

    public class ManagerStatsDto
    {
        public int TeamMembers { get; set; }
        public int ActiveProjects { get; set; }
        public int PendingLeaves { get; set; }
        public int TeamAttendance { get; set; }
        public int PendingExpenses { get; set; }
        public int PerformanceReviews { get; set; }
    }
}