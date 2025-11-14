using API_React_FinalProject.Data;
using API_React_FinalProject.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace API_React_FinalProject.Repository
{
    public class PerformanceReviewRepository : GenericRepository<PerformanceReview>, IPerformanceReviewRepository
    {
        public PerformanceReviewRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<PerformanceReview>> GetAllWithIncludesAsync()
        {
            return await _context.PerformanceReviews
                .Include(pr => pr.Employee)
                .Include(pr => pr.Project)
                .ToListAsync();
        }

        public async Task<IEnumerable<PerformanceReview>> GetByEmployeeIdAsync(int employeeId)
        {
            return await _context.PerformanceReviews
                .Include(pr => pr.Employee)
                .Include(pr => pr.Project)
                .Where(pr => pr.EmployeeId == employeeId)
                .ToListAsync();
        }

        public async Task<IEnumerable<PerformanceReview>> GetByManagerIdAsync(int managerId)
        {
            return await _context.PerformanceReviews
                .Include(pr => pr.Employee)
                .Include(pr => pr.Project)
                .Where(pr => pr.Employee.ManagerId == managerId)
                .ToListAsync();
        }

        public async Task<PerformanceReview?> GetByIdWithIncludesAsync(int id)
        {
            return await _context.PerformanceReviews
                .Include(pr => pr.Employee)
                .Include(pr => pr.Project)
                .FirstOrDefaultAsync(pr => pr.ReviewId == id);
        }
    }
}