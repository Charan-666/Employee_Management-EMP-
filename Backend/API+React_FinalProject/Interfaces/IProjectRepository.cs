using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface IProjectRepository : IGenericRepository<Project>
    {
        Task<IEnumerable<Project>> GetAllWithIncludesAsync();
        Task<Project?> GetByIdWithIncludesAsync(int id);
        Task<IEnumerable<Project>> GetByManagerIdAsync(int managerId);
    }
}