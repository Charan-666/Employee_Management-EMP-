using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace API_React_FinalProject.Models
{
    public class ResignationRequest
    {
        public int ResignationRequestId { get; set; }

        public int EmployeeId { get; set; }
        public virtual Employee Employee { get; set; }

        [Required]
        public DateTime RequestedDate { get; set; } = DateTime.UtcNow;

        [Required]
        public DateTime LastWorkingDay { get; set; }

        [Required]
        [MaxLength(500)]
        public string Reason { get; set; }

        [MaxLength(1000)]
        public string Notes { get; set; }

        [MaxLength(50)]
        public RequestStatus Status { get; set; } = RequestStatus.Pending;

        public int? ProcessedBy { get; set; }
        [ForeignKey("ProcessedBy")]
        public virtual Employee ProcessedByEmployee { get; set; }

        public DateTime? ProcessedDate { get; set; }

        [MaxLength(1000)]
        public string ProcessingNotes { get; set; }
    }
}