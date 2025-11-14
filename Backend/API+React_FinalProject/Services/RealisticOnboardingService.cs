using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using AutoMapper;
using System.Security.Cryptography;
using System.Text;

namespace API_React_FinalProject.Services
{
    public class RealisticOnboardingService : IRealisticOnboardingService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly IEmailService _emailService;

        public RealisticOnboardingService(IUnitOfWork unitOfWork, IMapper mapper, IEmailService emailService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _emailService = emailService;
        }

        // Phase 1: HR/Admin creates employee record with pending status
        public async Task<OnboardingResponse> InitiateOnboardingAsync(InitialOnboardingRequest request)
        {
            // Validate department and designation exist
            var department = await _unitOfWork.DepartmentRepository.GetByIdAsync(request.DepartmentId);
            if (department == null)
                throw new ArgumentException(ErrorMessages.DepartmentNotFound);

            var designation = await _unitOfWork.DesignationRepository.GetByIdAsync(request.DesignationId);
            if (designation == null)
                throw new ArgumentException(ErrorMessages.DesignationNotFound);

            // Check if email already exists in both Employee and User tables
            var existingEmployee = await _unitOfWork.EmployeeRepository.GetByEmailAsync(request.Email);
            if (existingEmployee != null)
            {
                // Check if this employee has a corresponding user record
                var users = await _unitOfWork.UserRepository.GetAllAsync();
                var existingUser = users.FirstOrDefault(u => u.EmployeeId == existingEmployee.EmployeeId);
                
                if (existingUser != null)
                {
                    // Both employee and user exist - normal duplicate
                    throw new ArgumentException(ErrorMessages.EmailAlreadyExists);
                }
                else
                {
                    // Employee exists but no user - cleanup orphaned employee record
                    _unitOfWork.EmployeeRepository.Delete(existingEmployee);
                    await _unitOfWork.SaveAsync();
                }
            }

            // Validate manager if provided
            if (request.ManagerId.HasValue && request.ManagerId.Value > 0)
            {
                var manager = await _unitOfWork.EmployeeRepository.GetByIdAsync(request.ManagerId.Value);
                if (manager == null)
                    throw new ArgumentException(ErrorMessages.ManagerNotFound);
                
                if (manager.Status != EmployeeStatus.Active)
                    throw new ArgumentException(ErrorMessages.ManagerNotActive);
            }

            // Use transaction to ensure both Employee and User are created together
            using var transaction = await _unitOfWork.BeginTransactionAsync();
            try
            {
                // Create employee with pending status
                var employee = new Employee
                {
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    Email = request.Email,
                    DepartmentId = request.DepartmentId,
                    DesignationId = request.DesignationId,
                    ManagerId = request.ManagerId,
                    BaseSalary = request.BaseSalary,
                    DateOfJoining = request.DateOfJoining,
                    Status = EmployeeStatus.Onboarding
                };

                await _unitOfWork.EmployeeRepository.AddAsync(employee);
                await _unitOfWork.SaveAsync();

                // Generate onboarding token and temporary credentials
                var onboardingToken = GenerateOnboardingToken(employee.EmployeeId);
                var tempUsername = GenerateUsername(request.FirstName, request.LastName, employee.EmployeeId);
                var tempPassword = GenerateTemporaryPassword();

                // Create user account with temporary password
                var user = new User
                {
                    EmployeeId = employee.EmployeeId,
                    Username = tempUsername,
                    PasswordHash = PasswordHelper.HashPassword(tempPassword),
                    Role = Enum.Parse<UserRole>(request.Role)
                };

                await _unitOfWork.UserRepository.AddAsync(user);
                await _unitOfWork.SaveAsync();

                // Commit transaction only if both records are created successfully
                await transaction.CommitAsync();

                // Send onboarding email with token and temporary credentials
                await _emailService.SendOnboardingEmailAsync(employee.Email, $"{employee.FirstName} {employee.LastName}", onboardingToken, tempUsername, tempPassword);

                return new OnboardingResponse
                {
                    EmployeeId = employee.EmployeeId,
                    FirstName = employee.FirstName,
                    LastName = employee.LastName,
                    Email = employee.Email,
                    Username = tempUsername,
                    Status = employee.Status.ToString(),
                    OnboardingToken = onboardingToken,
                    DateOfJoining = employee.DateOfJoining
                };
            }
            catch
            {
                // Rollback transaction if any error occurs
                await transaction.RollbackAsync();
                throw;
            }
        }

        // Phase 2: Employee completes onboarding with their own password and profile
        public async Task<OnboardingResponse> CompleteOnboardingAsync(CompleteOnboardingRequest request, IFormFile? profilePicture = null)
        {
            // Validate onboarding token
            if (!await ValidateOnboardingTokenAsync(request.OnboardingToken))
                throw new ArgumentException(ErrorMessages.InvalidOnboardingToken);

            // Validate password confirmation
            if (request.NewPassword != request.ConfirmPassword)
                throw new ArgumentException(ErrorMessages.PasswordConfirmationMismatch);

            // Find employee by token (simplified - in real app, store tokens in database)
            var employeeId = ExtractEmployeeIdFromToken(request.OnboardingToken);
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
            if (employee == null || employee.Status != EmployeeStatus.Onboarding)
                throw new ArgumentException(ErrorMessages.OnboardingAlreadyCompleted);

            // Handle profile picture upload
            if (profilePicture != null && profilePicture.Length > 0)
            {
                var allowedTypes = new[] { "image/jpeg", "image/jpg", "image/png", "image/gif" };
                if (!allowedTypes.Contains(profilePicture.ContentType.ToLower()))
                    throw new ArgumentException(ErrorMessages.InvalidFileType);

                if (profilePicture.Length > 5 * 1024 * 1024)
                    throw new ArgumentException(ErrorMessages.FileSizeExceeded);

                using var memoryStream = new MemoryStream();
                await profilePicture.CopyToAsync(memoryStream);
                employee.ProfilePicture = memoryStream.ToArray();
            }

            // Update employee status to active
            employee.Status = EmployeeStatus.Active;
            _unitOfWork.EmployeeRepository.Update(employee);

            // Update user password and username to email
            var users = await _unitOfWork.UserRepository.GetAllAsync();
            var user = users.FirstOrDefault(u => u.EmployeeId == employee.EmployeeId);
            if (user != null)
            {
                user.PasswordHash = PasswordHelper.HashPassword(request.NewPassword);
                user.Username = employee.Email; // Update username to email after onboarding
                _unitOfWork.UserRepository.Update(user);
            }

            await _unitOfWork.SaveAsync();

            // Send welcome email after successful onboarding completion
            await _emailService.SendWelcomeEmailAsync(employee.Email, $"{employee.FirstName} {employee.LastName}");

            return new OnboardingResponse
            {
                EmployeeId = employee.EmployeeId,
                FirstName = employee.FirstName,
                LastName = employee.LastName,
                Email = employee.Email,
                Username = user?.Username ?? "",
                Status = employee.Status.ToString(),
                DateOfJoining = employee.DateOfJoining
            };
        }

        public async Task<bool> ValidateOnboardingTokenAsync(string token)
        {
            try
            {
                var parts = token.Split('_');
                if (parts.Length != 4 || parts[0] != "OBT") return false;

                var employeeId = int.Parse(parts[1]);
                var timestamp = long.Parse(parts[2]);
                var tokenTime = DateTimeOffset.FromUnixTimeSeconds(timestamp);

                // Token valid for 7 days
                var isValid = DateTime.UtcNow.Subtract(tokenTime.DateTime).TotalDays <= 7;
                
                // Also check if employee exists and is in onboarding status
                var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
                return isValid && employee != null && employee.Status == EmployeeStatus.Onboarding;
            }
            catch
            {
                return false;
            }
        }

        public async Task<OnboardingResponse> ResendOnboardingEmailAsync(int employeeId)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
            if (employee == null || employee.Status != EmployeeStatus.Onboarding)
                throw new ArgumentException(ErrorMessages.OnboardingAlreadyCompleted);

            var newToken = GenerateOnboardingToken(employee.EmployeeId);
            
            // Get user for resending credentials
            var user = await _unitOfWork.UserRepository.GetByIdAsync(employee.EmployeeId);
            var tempPassword = GenerateTemporaryPassword(); // Generate new temp password
            
            // Update user with new temp password
            if (user != null)
            {
                user.PasswordHash = PasswordHelper.HashPassword(tempPassword);
                _unitOfWork.UserRepository.Update(user);
                await _unitOfWork.SaveAsync();
            }
            
            // Send new onboarding email
            await _emailService.SendOnboardingEmailAsync(employee.Email, $"{employee.FirstName} {employee.LastName}", newToken, user?.Username ?? "", tempPassword);

            return new OnboardingResponse
            {
                EmployeeId = employee.EmployeeId,
                FirstName = employee.FirstName,
                LastName = employee.LastName,
                Email = employee.Email,
                Status = employee.Status.ToString(),
                OnboardingToken = newToken,
                DateOfJoining = employee.DateOfJoining
            };
        }

        private string GenerateOnboardingToken(int employeeId)
        {
            var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            var randomBytes = new byte[8];
            RandomNumberGenerator.Fill(randomBytes);
            var randomString = Convert.ToBase64String(randomBytes).Replace("+", "").Replace("/", "").Replace("=", "");
            return $"OBT_{employeeId}_{timestamp}_{randomString}";
        }

        private string GenerateUsername(string firstName, string lastName, int employeeId)
        {
            var baseUsername = $"{firstName.ToLower()}.{lastName.ToLower()}";
            return $"{baseUsername}{employeeId:D3}"; // e.g., john.doe001
        }

        private string GenerateTemporaryPassword()
        {
            const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
            var random = new Random();
            return new string(Enumerable.Repeat(chars, 8).Select(s => s[random.Next(s.Length)]).ToArray());
        }

        private int ExtractEmployeeIdFromToken(string token)
        {
            var parts = token.Split('_');
            if (parts.Length != 4) throw new ArgumentException(ErrorMessages.InvalidTokenFormat);
            return int.Parse(parts[1]);
        }
    }
}