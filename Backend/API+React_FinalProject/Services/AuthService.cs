using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using AutoMapper;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace API_React_FinalProject.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IConfiguration _configuration;
        private readonly IMapper _mapper;

        public AuthService(IUnitOfWork unitOfWork, IConfiguration configuration, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _configuration = configuration;
            _mapper = mapper;
        }

        public async Task<LoginResponseDto> LoginAsync(LoginDto loginDto)
        {
            var user = await _unitOfWork.UserRepository.GetUserWithEmployeeAsync(loginDto.Username);
            
            // If not found by username, try by employee email
            if (user == null)
            {
                var employee = await _unitOfWork.EmployeeRepository.GetByEmailAsync(loginDto.Username);
                if (employee != null)
                {
                    var users = await _unitOfWork.UserRepository.GetAllAsync();
                    user = users.FirstOrDefault(u => u.EmployeeId == employee.EmployeeId);
                }
            }
            
            if (user == null || !VerifyPassword(loginDto.Password, user.PasswordHash))
            {
                throw new UnauthorizedAccessException(ErrorMessages.InvalidCredentials);
            }

            var token = GenerateJwtToken(user.UserId, user.Username, user.Role.ToString(), user.EmployeeId);
            
            var response = _mapper.Map<LoginResponseDto>(user);
            response.Token = token;
            
            return response;
        }

        public string HashPassword(string password)
        {
            using var rng = RandomNumberGenerator.Create();
            var salt = new byte[16];
            rng.GetBytes(salt);

            using var pbkdf2 = new Rfc2898DeriveBytes(password, salt, 10000, HashAlgorithmName.SHA256);
            var hash = pbkdf2.GetBytes(32);

            var hashBytes = new byte[48];
            Array.Copy(salt, 0, hashBytes, 0, 16);
            Array.Copy(hash, 0, hashBytes, 16, 32);

            return Convert.ToBase64String(hashBytes);
        }

        public bool VerifyPassword(string password, string hashedPassword)
        {
            var hashBytes = Convert.FromBase64String(hashedPassword);
            var salt = new byte[16];
            Array.Copy(hashBytes, 0, salt, 0, 16);

            using var pbkdf2 = new Rfc2898DeriveBytes(password, salt, 10000, HashAlgorithmName.SHA256);
            var hash = pbkdf2.GetBytes(32);

            for (int i = 0; i < 32; i++)
            {
                if (hashBytes[i + 16] != hash[i])
                    return false;
            }
            return true;
        }

        public string GenerateJwtToken(int userId, string username, string role, int employeeId)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration[AppSettings.JwtKey]));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                new Claim(ClaimTypes.Name, username),
                new Claim(ClaimTypes.Role, role),
                new Claim(CustomClaimTypes.EmployeeId, employeeId.ToString())
            };

            var token = new JwtSecurityToken(
                issuer: _configuration[AppSettings.JwtIssuer],
                audience: _configuration[AppSettings.JwtAudience],
                claims: claims,
                expires: DateTime.Now.AddHours(24),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public async Task<bool> ResetPasswordAsync(string email, string newPassword)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByEmailAsync(email);
            if (employee == null)
                return false;

            var users = await _unitOfWork.UserRepository.GetAllAsync();
            var user = users.FirstOrDefault(u => u.EmployeeId == employee.EmployeeId);
            if (user == null)
                return false;

            user.PasswordHash = HashPassword(newPassword);
            _unitOfWork.UserRepository.Update(user);
            await _unitOfWork.SaveAsync();
            return true;
        }

        public async Task<bool> ChangePasswordAsync(int employeeId, string currentPassword, string newPassword)
        {
            var users = await _unitOfWork.UserRepository.GetAllAsync();
            var user = users.FirstOrDefault(u => u.EmployeeId == employeeId);
            
            if (user == null)
                throw new UnauthorizedAccessException("User not found");
            
            if (!VerifyPassword(currentPassword, user.PasswordHash))
                throw new UnauthorizedAccessException("Current password is incorrect");
            
            if (currentPassword == newPassword)
                throw new ArgumentException("New password must be different from current password");
            
            user.PasswordHash = HashPassword(newPassword);
            _unitOfWork.UserRepository.Update(user);
            await _unitOfWork.SaveAsync();
            return true;
        }

        public async Task<IEnumerable<UserDto>> GetAllUsersAsync()
        {
            var users = await _unitOfWork.UserRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<UserDto>>(users);
        }
    }
}