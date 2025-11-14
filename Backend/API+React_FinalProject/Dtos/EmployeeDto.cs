using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Dtos
{
    public class EmployeeDto
    {
        public int EmployeeId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public DateTime DateOfJoining { get; set; }
        public decimal? BaseSalary { get; set; }
        public string Status { get; set; } = string.Empty;
        public int? ManagerId { get; set; }
        public string? ManagerName { get; set; }
        public int DepartmentId { get; set; }
        public string DepartmentName { get; set; } = string.Empty;
        public int DesignationId { get; set; }
        public string DesignationTitle { get; set; } = string.Empty;
        public string? ProfilePictureBase64 { get; set; }
    }

    public class UpdateEmployeeDto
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
        
        public int? ManagerId { get; set; }
        
        public DateTime DateOfJoining { get; set; }
    }
}