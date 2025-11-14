using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Dtos
{
    public class AdminResetPasswordDto
    {
        [Required]
        public int EmployeeId { get; set; }

        [Required]
        [MinLength(6)]
        public string NewPassword { get; set; }
    }

    public class ForgotPasswordDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; }
    }

    public class VerifyOtpDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; }
        
        [Required]
        [StringLength(6, MinimumLength = 6)]
        public string OtpCode { get; set; }
    }

    public class ResetPasswordDto
    {
        [Required]
        public string ResetToken { get; set; }
        
        [Required]
        [MinLength(6)]
        public string NewPassword { get; set; }
    }
}