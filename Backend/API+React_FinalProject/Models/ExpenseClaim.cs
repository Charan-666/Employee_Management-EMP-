using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace API_React_FinalProject.Models
{
    public class ExpenseClaim
    {
        public int ExpenseClaimId { get; set; }

        public int EmployeeId { get; set; }
        public virtual Employee Employee { get; set; }

        [Required]
        [MaxLength(50)]
        public ClaimType ClaimType { get; set; }

        [Required]
        [Column(TypeName = "decimal(18, 2)")]
        public decimal Amount { get; set; }

        public DateTime DateOfExpense { get; set; }


        [Column(TypeName = "varbinary(max)")]
        public byte[] ClaimDocument { get; set; }

        [Required]
        [MaxLength(50)]
        public RequestStatus Status { get; set; }

        
        public ClaimPaymentStatus PaymentStatus { get; set; }

        public int? ApproverId { get; set; }
        [ForeignKey("ApproverId")]
        public virtual Employee Approver { get; set; }

        [MaxLength(500)]
        public string ManagerNotes { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Medical specific fields
        [MaxLength(100)]
        public string? PatientName { get; set; }
        [MaxLength(200)]
        public string? HospitalName { get; set; }
        [MaxLength(100)]
        public string? TreatmentType { get; set; }

        // Travel specific fields
        [MaxLength(100)]
        public string? FromLocation { get; set; }
        [MaxLength(100)]
        public string? ToLocation { get; set; }
        [MaxLength(200)]
        public string? TravelPurpose { get; set; }
        [MaxLength(50)]
        public string? TransportMode { get; set; }

        // Education specific fields
        [MaxLength(200)]
        public string? CourseName { get; set; }
        [MaxLength(200)]
        public string? InstituteName { get; set; }
        public DateTime? CourseStartDate { get; set; }
        public DateTime? CourseEndDate { get; set; }

        // Miscellaneous specific fields
        [MaxLength(300)]
        public string? ExpenseDescription { get; set; }
        [MaxLength(500)]
        public string? Justification { get; set; }
    }
}
