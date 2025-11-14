using API_React_FinalProject.Data;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using Microsoft.EntityFrameworkCore;

namespace API_React_FinalProject.Repository
{
    public class LeaveRequestRepository : GenericRepository<LeaveRequest>, ILeaveRequestRepository
    {
        public LeaveRequestRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<LeaveRequest>> GetByManagerIdAsync(int managerId)
        {
            return await _context.LeaveRequests
                .Include(lr => lr.Employee)
                .Include(lr => lr.Approver)
                .Where(lr => lr.Employee.ManagerId == managerId)
                .ToListAsync();
        }

        public async Task<IEnumerable<LeaveRequest>> GetByEmployeeIdAsync(int employeeId)
        {
            var requests = await _context.LeaveRequests
                .Include(lr => lr.Employee)
                .Include(lr => lr.Approver)
                .Where(lr => lr.EmployeeId == employeeId)
                .ToListAsync();
            
            Console.WriteLine($"Repository: Found {requests.Count} requests for employee {employeeId}");
            return requests;
        }

        public async Task<IEnumerable<LeaveRequest>> GetAllWithIncludesAsync()
        {
            return await _context.LeaveRequests
                .Include(lr => lr.Employee)
                .Include(lr => lr.Approver)
                .ToListAsync();
        }
    }
}