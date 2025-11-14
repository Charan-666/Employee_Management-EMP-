using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Dtos
{
    // Phase 1: HR/Admin creates initial employee record
    public class InitialOnboardingRequest
    {
        [Required]
        public string FirstName { get; set; } = string.Empty;
        
        [Required]
        public string LastName { get; set; } = string.Empty;
        
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
        
        [Required]
        public int DepartmentId { get; set; }
        
        [Required]
        public int DesignationId { get; set; }
        
        [Required]
        public string Role { get; set; } = string.Empty; // "HR", "Manager", "Employee"
        
        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Base salary must be greater than 0")]
        public decimal BaseSalary { get; set; }
        
        public DateTime DateOfJoining { get; set; } = DateTime.Now;
        
        public int? ManagerId { get; set; } // null = Department Head, number = Reports to that employee
    }

    // Phase 2: Employee completes their onboarding
    public class CompleteOnboardingRequest
    {
        [Required]
        public string OnboardingToken { get; set; } = string.Empty; // Sent via email
        
        [Required]
        [MinLength(6)]
        public string NewPassword { get; set; } = string.Empty;
        
        [Required]
        public string ConfirmPassword { get; set; } = string.Empty;
    }

    public class OnboardingResponse
    {
        public int EmployeeId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty; // "PendingOnboarding", "Active"
        public string OnboardingToken { get; set; } = string.Empty; // Only for initial creation
        public DateTime DateOfJoining { get; set; }
    }
}