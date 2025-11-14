namespace API_React_FinalProject.Models;

using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class Employee
{
    [Key]
    public int EmployeeId { get; set; }

    [Required]
    [MaxLength(100)]
    public string FirstName { get; set; }

    [Required]
    [MaxLength(100)]
    public string LastName { get; set; }

    [Required]
    [MaxLength(256)]
    public string Email { get; set; } // Unique identifier and for Security/Login

    [Column(TypeName = "varbinary(max)")]
    public byte[]? ProfilePicture { get; set; }

    [Required]
    public DateTime DateOfJoining { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal? BaseSalary { get; set; }

    // Navigation Properties
    public int? ManagerId { get; set; }
    [ForeignKey("ManagerId")]
    public virtual Employee Manager { get; set; } // Self-referencing Foreign Key

    public int DepartmentId { get; set; }
    public virtual Department Department { get; set; }

    public int DesignationId { get; set; }
    public virtual Designation Designation { get; set; }

    // Status for Onboarding/Offboarding (e.g., "Active", "Onboarding", "Resigned", "Terminated")
    [MaxLength(50)]
    public EmployeeStatus Status { get; set; }

    public virtual User UserAccount { get; set; }

    // Navigation Property for messages received by this employee
    public virtual ICollection<EmployeeCommunicationRecipient> ReceivedCommunications { get; set; } = new List<EmployeeCommunicationRecipient>();
}
