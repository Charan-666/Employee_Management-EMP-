using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface IResignationRequestRepository : IGenericRepository<ResignationRequest>
    {
        Task<IEnumerable<ResignationRequest>> GetPendingRequestsAsync();
        Task<IEnumerable<ResignationRequest>> GetByEmployeeIdAsync(int employeeId);
    }
}