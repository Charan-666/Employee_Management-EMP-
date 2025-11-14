using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface ILeaveRequestRepository : IGenericRepository<LeaveRequest>
    {
        Task<IEnumerable<LeaveRequest>> GetByManagerIdAsync(int managerId);
        Task<IEnumerable<LeaveRequest>> GetByEmployeeIdAsync(int employeeId);
        Task<IEnumerable<LeaveRequest>> GetAllWithIncludesAsync();
    }
}