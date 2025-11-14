using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;

namespace API_React_FinalProject.Interfaces
{
    public interface IUserRepository : IGenericRepository<User>
    {
        Task<User> GetUserByUsernameAsync(string username);
        Task<User> GetUserWithEmployeeAsync(string username);
        Task<User?> GetByUsernameAsync(string username);
        Task<User> GetUserByEmployeeIdAsync(int employeeId);
        Task<IEnumerable<User>> GetUsersByRoleAsync(UserRole role);
        Task<User?> GetUserByEmailAsync(string email);
    }
}