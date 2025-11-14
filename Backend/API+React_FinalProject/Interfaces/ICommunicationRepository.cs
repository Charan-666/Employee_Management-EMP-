using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface ICommunicationRepository : IGenericRepository<Communication>
    {
        Task<IEnumerable<Communication>> GetAllWithIncludesAsync();
        Task<Communication?> GetByIdWithIncludesAsync(int id);
        Task<IEnumerable<Communication>> GetByRecipientIdAsync(int employeeId);
        Task<IEnumerable<Communication>> GetByAuthorIdAsync(int authorId);
        Task<int> GetUnreadCountAsync(int employeeId);
    }
}