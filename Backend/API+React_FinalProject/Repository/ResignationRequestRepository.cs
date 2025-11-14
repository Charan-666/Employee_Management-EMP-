using API_React_FinalProject.Data;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace API_React_FinalProject.Repository
{
    public class ResignationRequestRepository : GenericRepository<ResignationRequest>, IResignationRequestRepository
    {
        public ResignationRequestRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<ResignationRequest>> GetPendingRequestsAsync()
        {
            return await _context.ResignationRequests
                .Include(r => r.Employee)
                .Include(r => r.ProcessedByEmployee)
                .Where(r => r.Status == RequestStatus.Pending)
                .ToListAsync();
        }

        public async Task<IEnumerable<ResignationRequest>> GetByEmployeeIdAsync(int employeeId)
        {
            return await _context.ResignationRequests
                .Include(r => r.Employee)
                .Include(r => r.ProcessedByEmployee)
                .Where(r => r.EmployeeId == employeeId)
                .ToListAsync();
        }
    }
}