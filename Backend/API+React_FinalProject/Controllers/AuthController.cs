using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API_React_FinalProject.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly PasswordResetService _passwordResetService;
        private readonly ILogger<AuthController> _logger;

        public AuthController(IAuthService authService, PasswordResetService passwordResetService, ILogger<AuthController> logger)
        {
            _authService = authService;
            _passwordResetService = passwordResetService;
            _logger = logger;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromForm] LoginDto loginDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                _logger.LogInformation("Login attempt for email: {Email}", loginDto.Email);
                var result = await _authService.LoginAsync(loginDto);
                _logger.LogInformation("Successful login for email: {Email}", loginDto.Email);
                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Failed login attempt for email: {Email}", loginDto.Email);
                return Unauthorized(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during login for email: {Email}", loginDto.Email);
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromForm] ForgotPasswordDto forgotPasswordDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                _logger.LogInformation("Password reset initiated for email: {Email}", forgotPasswordDto.Email);
                var result = await _passwordResetService.InitiatePasswordResetAsync(forgotPasswordDto.Email);
                return Ok(new { message = result });
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Password reset attempted for non-existent email: {Email}", forgotPasswordDto.Email);
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during password reset for email: {Email}", forgotPasswordDto.Email);
                return StatusCode(500, new { message = "An error occurred", error = ex.Message });
            }
        }

        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp([FromForm] VerifyOtpDto verifyOtpDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                _logger.LogInformation("OTP verification attempt for email: {Email}", verifyOtpDto.Email);
                var resetToken = await _passwordResetService.VerifyOtpAsync(verifyOtpDto.Email, verifyOtpDto.OtpCode);
                _logger.LogInformation("Successful OTP verification for email: {Email}", verifyOtpDto.Email);
                return Ok(new { resetToken });
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed OTP verification for email: {Email}", verifyOtpDto.Email);
                return BadRequest(new { message = ErrorMessages.InvalidOtp, error = ex.Message });
            }
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromForm] ResetPasswordDto resetPasswordDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                _logger.LogInformation("Password reset attempt with token");
                var result = await _passwordResetService.ResetPasswordAsync(resetPasswordDto.ResetToken, resetPasswordDto.NewPassword);
                _logger.LogInformation("Successful password reset");
                return Ok(new { message = result });
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed password reset attempt");
                return BadRequest(new { message = ErrorMessages.InvalidResetToken, error = ex.Message });
            }
        }

        [HttpGet("users")]
        public async Task<ActionResult> GetAllUsers()
        {
            try
            {
                _logger.LogInformation("Retrieving all users");
                var users = await _authService.GetAllUsersAsync();
                return Ok(users);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving all users");
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrieving + " users" });
            }
        }

        [HttpPost("change-password")]
        [Authorize]
        public async Task<IActionResult> ChangePassword([FromForm] ChangePasswordDto changePasswordDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                {
                    return BadRequest(new { message = "Invalid employee ID" });
                }
                
                _logger.LogInformation("Password change attempt for employee: {EmployeeId}", employeeId);
                var result = await _authService.ChangePasswordAsync(employeeId, changePasswordDto.CurrentPassword, changePasswordDto.NewPassword);
                _logger.LogInformation("Successful password change for employee: {EmployeeId}", employeeId);
                return Ok(new { message = "Password changed successfully" });
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Failed password change attempt");
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during password change");
                return StatusCode(500, new { message = "Failed to change password" });
            }
        }

        [HttpPost("logout")]
        public IActionResult Logout()
        {
            _logger.LogInformation("User logout");
            return Ok(new { message = SuccessMessages.LogoutSuccessful });
        }
    }
}