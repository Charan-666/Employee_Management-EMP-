using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Dtos
{
    public abstract class BaseExpenseClaimDto
    {
        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Amount must be greater than 0")]
        public decimal Amount { get; set; }

        [Required]
        public DateTime DateOfExpense { get; set; }

        [Required]
        public IFormFile ClaimDocument { get; set; }

        public abstract ClaimType ClaimType { get; }
    }

    public class CreateMedicalClaimDto : BaseExpenseClaimDto
    {
        public override ClaimType ClaimType => ClaimType.Medical;

        [Required]
        public string PatientName { get; set; }

        [Required]
        public string HospitalName { get; set; }

        [Required]
        public string TreatmentType { get; set; }
    }

    public class CreateTravelClaimDto : BaseExpenseClaimDto
    {
        public override ClaimType ClaimType => ClaimType.Travel;

        [Required]
        public string FromLocation { get; set; }

        [Required]
        public string ToLocation { get; set; }

        [Required]
        public string TravelPurpose { get; set; }

        [Required]
        public string TransportMode { get; set; }
    }

    public class CreateEducationClaimDto : BaseExpenseClaimDto
    {
        public override ClaimType ClaimType => ClaimType.Education;

        [Required]
        public string CourseName { get; set; }

        [Required]
        public string InstituteName { get; set; }

        [Required]
        public DateTime CourseStartDate { get; set; }

        public DateTime? CourseEndDate { get; set; }
    }

    public class CreateMiscellaneousClaimDto : BaseExpenseClaimDto
    {
        public override ClaimType ClaimType => ClaimType.Miscellaneous;

        [Required]
        public string ExpenseDescription { get; set; }

        [Required]
        public string Justification { get; set; }
    }

    public abstract class BaseExpenseClaimResponseDto
    {
        public int ExpenseClaimId { get; set; }
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public string ClaimType { get; set; }
        public decimal Amount { get; set; }
        public DateTime DateOfExpense { get; set; }
        public string Status { get; set; }
        public string PaymentStatus { get; set; }
        public int? ApproverId { get; set; }
        public string? ApproverName { get; set; }
        public string? ManagerNotes { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class MedicalClaimResponseDto : BaseExpenseClaimResponseDto
    {
        public string PatientName { get; set; }
        public string HospitalName { get; set; }
        public string TreatmentType { get; set; }
    }

    public class TravelClaimResponseDto : BaseExpenseClaimResponseDto
    {
        public string FromLocation { get; set; }
        public string ToLocation { get; set; }
        public string TravelPurpose { get; set; }
        public string TransportMode { get; set; }
    }

    public class EducationClaimResponseDto : BaseExpenseClaimResponseDto
    {
        public string CourseName { get; set; }
        public string InstituteName { get; set; }
        public DateTime CourseStartDate { get; set; }
        public DateTime? CourseEndDate { get; set; }
    }

    public class MiscellaneousClaimResponseDto : BaseExpenseClaimResponseDto
    {
        public string ExpenseDescription { get; set; }
        public string Justification { get; set; }
    }

    // Keep the generic one for lists and general use
    public class ExpenseClaimDto : BaseExpenseClaimResponseDto
    {
        public string? PatientName { get; set; }
        public string? HospitalName { get; set; }
        public string? TreatmentType { get; set; }
        public string? FromLocation { get; set; }
        public string? ToLocation { get; set; }
        public string? TravelPurpose { get; set; }
        public string? TransportMode { get; set; }
        public string? CourseName { get; set; }
        public string? InstituteName { get; set; }
        public DateTime? CourseStartDate { get; set; }
        public DateTime? CourseEndDate { get; set; }
        public string? ExpenseDescription { get; set; }
        public string? Justification { get; set; }
    }

    public class ApproveExpenseClaimDto
    {
        [Required]
        public RequestStatus Status { get; set; }

        [Required]
        [MaxLength(500)]
        public string ManagerNotes { get; set; }
    }

    public class UpdatePaymentStatusDto
    {
        [Required]
        public ClaimPaymentStatus PaymentStatus { get; set; }
    }
}