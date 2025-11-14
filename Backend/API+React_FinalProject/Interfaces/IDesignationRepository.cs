using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface IDesignationRepository : IGenericRepository<Designation>
    {
        Task<bool> DesignationExistsAsync(string title);
        Task<bool> DesignationExistsAsync(string title, int excludeId);
    }
}