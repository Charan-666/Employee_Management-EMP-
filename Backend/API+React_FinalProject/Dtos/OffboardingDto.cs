using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Dtos
{
    public class SubmitResignationDto
    {
        [Required]
        public DateTime LastWorkingDay { get; set; }

        [Required]
        [MaxLength(500)]
        public string Reason { get; set; }

        [MaxLength(1000)]
        public string Notes { get; set; }
    }

    public class InitiateOffboardingDto
    {
        [Required]
        public int EmployeeId { get; set; }

        [Required]
        public EmployeeStatus OffboardingType { get; set; } // Resigned or Terminated

        [Required]
        public DateTime LastWorkingDay { get; set; }

        [Required]
        [MaxLength(500)]
        public string Reason { get; set; }

        [MaxLength(1000)]
        public string Notes { get; set; }

        public bool CalculateFinalSettlement { get; set; } = true;
    }

    public class ResignationRequestDto
    {
        public int ResignationRequestId { get; set; }
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public DateTime RequestedDate { get; set; }
        public DateTime LastWorkingDay { get; set; }
        public string Reason { get; set; }
        public string Notes { get; set; }
        public RequestStatus Status { get; set; }
        public int? ProcessedBy { get; set; }
        public string ProcessedByName { get; set; }
        public DateTime? ProcessedDate { get; set; }
        public string ProcessingNotes { get; set; }
    }

    public class ProcessResignationDto
    {
        [Required]
        public RequestStatus Status { get; set; }

        [MaxLength(1000)]
        public string ProcessingNotes { get; set; }
    }

    public class OffboardingResponseDto
    {
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public EmployeeStatus Status { get; set; }
        public DateTime LastWorkingDay { get; set; }
        public string Reason { get; set; }
        public string Notes { get; set; }
        public DateTime ProcessedDate { get; set; }
        public FinalSettlementDto? FinalSettlement { get; set; }
    }

    public class FinalSettlementDto
    {
        public decimal PendingSalary { get; set; }
        public decimal UnusedLeaveEncashment { get; set; }
        public decimal PendingExpenseReimbursements { get; set; }
        public decimal NoticePeriodDeduction { get; set; }
        public decimal OtherDeductions { get; set; }
        public decimal GrossFinalSettlement { get; set; }
        public decimal TaxDeduction { get; set; }
        public decimal NetFinalSettlement { get; set; }
        public int UnusedLeaveDays { get; set; }
        public string SettlementNotes { get; set; }
    }
}