using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface IEmployeeRepository : IGenericRepository<Employee>
    {
        Task<Employee?> GetByEmailAsync(string email);
        Task<IEnumerable<Employee>> GetByDepartmentAsync(int departmentId);
        Task<IEnumerable<Employee>> GetByDesignationAsync(int designationId);
        Task<IEnumerable<Employee>> GetAllWithIncludesAsync();
    }
}