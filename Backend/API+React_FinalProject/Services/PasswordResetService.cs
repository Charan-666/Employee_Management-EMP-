using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using System.Security.Cryptography;
using System.Text;

namespace API_React_FinalProject.Services
{
    public class PasswordResetService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IEmailService _emailService;
        private readonly IAuthService _authService;
        private readonly ILogger<PasswordResetService> _logger;

        public PasswordResetService(IUnitOfWork unitOfWork, IEmailService emailService, IAuthService authService, ILogger<PasswordResetService> logger)
        {
            _unitOfWork = unitOfWork;
            _emailService = emailService;
            _authService = authService;
            _logger = logger;
        }

        public async Task<string> InitiatePasswordResetAsync(string email)
        {
            try
            {
                _logger.LogInformation("Initiating password reset for email: {Email}", email);
                
                var employee = await _unitOfWork.EmployeeRepository.GetByEmailAsync(email);
                if (employee == null)
                {
                    _logger.LogWarning("Password reset attempted for non-existent email: {Email}", email);
                    throw new KeyNotFoundException(ErrorMessages.UserNotFound);
                }

                var otpCode = GenerateOtp();
                var resetToken = GenerateResetToken();

                var passwordResetToken = new PasswordResetToken
                {
                    Email = email,
                    OtpCode = otpCode,
                    ResetToken = resetToken,
                    CreatedAt = DateTime.UtcNow,
                    ExpiresAt = DateTime.UtcNow.AddMinutes(AppSettings.OtpExpirationMinutes),
                    IsUsed = false
                };

                var existingTokens = (await _unitOfWork.PasswordResetTokens.GetAllAsync())
                    .Where(t => t.Email == email && !t.IsUsed);
                foreach (var token in existingTokens)
                {
                    _unitOfWork.PasswordResetTokens.Delete(token);
                }

                await _unitOfWork.PasswordResetTokens.AddAsync(passwordResetToken);
                await _unitOfWork.SaveAsync();

                await SendOtpEmail(email, otpCode);
                _logger.LogInformation("Password reset OTP sent successfully for email: {Email}", email);

                return SuccessMessages.OtpSent;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error initiating password reset for email: {Email}", email);
                throw;
            }
        }

        public async Task<string> VerifyOtpAsync(string email, string otpCode)
        {
            try
            {
                _logger.LogInformation("Verifying OTP for email: {Email}", email);
                
                var passwordResetToken = (await _unitOfWork.PasswordResetTokens.GetAllAsync())
                    .FirstOrDefault(t => t.Email == email && t.OtpCode == otpCode && 
                                       !t.IsUsed && t.ExpiresAt > DateTime.UtcNow);
                
                if (passwordResetToken == null)
                {
                    _logger.LogWarning("Invalid or expired OTP verification attempt for email: {Email}", email);
                    throw new UnauthorizedAccessException(ErrorMessages.InvalidOtp);
                }
                
                await SendResetLinkEmail(email, passwordResetToken.ResetToken);
                _logger.LogInformation("OTP verified successfully for email: {Email}", email);
                
                return passwordResetToken.ResetToken;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error verifying OTP for email: {Email}", email);
                throw;
            }
        }

        public async Task<string> ResetPasswordAsync(string resetToken, string newPassword)
        {
            try
            {
                _logger.LogInformation("Attempting password reset with token");
                
                var passwordResetToken = (await _unitOfWork.PasswordResetTokens.GetAllAsync())
                    .FirstOrDefault(t => t.ResetToken == resetToken && !t.IsUsed && t.ExpiresAt > DateTime.UtcNow);
                
                if (passwordResetToken == null)
                {
                    _logger.LogWarning("Invalid or expired reset token used");
                    throw new UnauthorizedAccessException(ErrorMessages.InvalidResetToken);
                }
                
                var success = await _authService.ResetPasswordAsync(passwordResetToken.Email, newPassword);
                if (!success)
                {
                    _logger.LogError("Failed to reset password for email: {Email}", passwordResetToken.Email);
                    throw new InvalidOperationException(ErrorMessages.PasswordResetFailed);
                }
                
                passwordResetToken.IsUsed = true;
                _unitOfWork.PasswordResetTokens.Update(passwordResetToken);
                await _unitOfWork.SaveAsync();
                
                _logger.LogInformation("Password reset successfully for email: {Email}", passwordResetToken.Email);
                return SuccessMessages.PasswordResetSuccessful;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error resetting password");
                throw;
            }
        }

        private string GenerateOtp()
        {
            var random = new Random();
            return random.Next(AppSettings.MinOtpValue, AppSettings.MaxOtpValue).ToString();
        }

        private string GenerateResetToken()
        {
            return Guid.NewGuid().ToString();
        }



        private async Task SendOtpEmail(string email, string otpCode)
        {
            try
            {
                var subject = EmailTemplates.PasswordResetOtpSubject;
                var body = string.Format(EmailTemplates.OtpEmailBody, otpCode);

                await _emailService.SendEmailAsync(email, subject, body);
                _logger.LogInformation("OTP email sent successfully to: {Email}", email);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send OTP email to: {Email}", email);
                throw;
            }
        }

        private async Task SendResetLinkEmail(string email, string resetToken)
        {
            try
            {
                var resetLink = string.Format(AppSettings.ResetPasswordUrl, resetToken);
                var subject = EmailTemplates.ResetPasswordSubject;
                var body = string.Format(EmailTemplates.ResetLinkEmailBody, resetLink);

                await _emailService.SendEmailAsync(email, subject, body);
                _logger.LogInformation("Reset link email sent successfully to: {Email}", email);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send reset link email to: {Email}", email);
                throw;
            }
        }
    }
}