using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface IDepartmentRepository : IGenericRepository<Department>
    {
        Task<bool> DepartmentExistsAsync(string name);
        Task<bool> DepartmentExistsAsync(string name, int excludeId);
    }
}