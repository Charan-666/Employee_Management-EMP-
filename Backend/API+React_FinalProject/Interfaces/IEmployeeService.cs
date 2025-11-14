using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface IEmployeeService
    {
        Task<IEnumerable<EmployeeDto>> GetAllEmployeesAsync(string userRole, int? managerId = null);
        Task<EmployeeDto> GetEmployeeByIdAsync(int id);
        Task<EmployeeDto> UpdateEmployeeAsync(int id, UpdateEmployeeDto updateDto);
        Task<EmployeeDto> UpdateEmployeeProfilePictureAsync(int id, IFormFile profilePicture);
        Task<bool> DeleteEmployeeAsync(int id);
    }
}