using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Models
{
    public class PasswordResetToken
    {
        public int Id { get; set; }
        
        [Required]
        [MaxLength(256)]
        public string Email { get; set; }
        
        [Required]
        [MaxLength(6)]
        public string OtpCode { get; set; }
        
        [Required]
        public string ResetToken { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime ExpiresAt { get; set; }
        
        public bool IsUsed { get; set; } = false;
    }
}