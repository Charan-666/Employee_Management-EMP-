using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface IPerformanceReviewService
    {
        Task<PerformanceReviewDto> CreateReviewAsync(CreatePerformanceReviewDto createDto);
        Task<IEnumerable<PerformanceReviewDto>> GetReviewsAsync(string userRole, int employeeId);
        Task<PerformanceReviewDto> GetReviewByIdAsync(int reviewId, string userRole, int employeeId);
        Task<EmployeePerformanceSummaryDto> GetEmployeePerformanceSummaryAsync(int employeeId);
    }
}