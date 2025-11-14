namespace API_React_FinalProject.Models;

using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class User
{
    [Key]
    public int UserId { get; set; }

    [Required]
    [MaxLength(256)]
    [EmailAddress]
    public string Username { get; set; } // Should match Employee.Email for consistency

    [Required]
    public string PasswordHash { get; set; }

    [Required]
    [MaxLength(50)]
    public UserRole Role { get; set; }
   

   


    public int EmployeeId { get; set; }
    [ForeignKey("EmployeeId")]
    public virtual Employee Employee { get; set; } // Navigation to the Employee's HR data
}