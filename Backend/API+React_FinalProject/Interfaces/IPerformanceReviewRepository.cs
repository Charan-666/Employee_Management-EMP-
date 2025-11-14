using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface IPerformanceReviewRepository : IGenericRepository<PerformanceReview>
    {
        Task<IEnumerable<PerformanceReview>> GetAllWithIncludesAsync();
        Task<IEnumerable<PerformanceReview>> GetByEmployeeIdAsync(int employeeId);
        Task<IEnumerable<PerformanceReview>> GetByManagerIdAsync(int managerId);
        Task<PerformanceReview?> GetByIdWithIncludesAsync(int id);
    }
}