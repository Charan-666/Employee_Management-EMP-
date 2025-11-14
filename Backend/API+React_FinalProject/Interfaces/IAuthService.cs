using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface IAuthService
    {
        Task<LoginResponseDto> LoginAsync(LoginDto loginDto);
        string HashPassword(string password);
        bool VerifyPassword(string password, string hashedPassword);
        string GenerateJwtToken(int userId, string username, string role, int employeeId);
        Task<bool> ResetPasswordAsync(string username, string newPassword);
        Task<bool> ChangePasswordAsync(int employeeId, string currentPassword, string newPassword);
        Task<IEnumerable<UserDto>> GetAllUsersAsync();
    }
}