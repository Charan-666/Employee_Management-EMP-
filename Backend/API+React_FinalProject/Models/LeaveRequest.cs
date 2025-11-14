using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace API_React_FinalProject.Models
{
    public class LeaveRequest
    {
        public int LeaveRequestId { get; set; }

        public int EmployeeId { get; set; }
        public virtual Employee Employee { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        [Required]
        [MaxLength(50)]
        public LeaveType LeaveType { get; set; }

      

        [Required]
        [MaxLength(50)]
        
        public RequestStatus Status { get; set; }

        public int? ApproverId { get; set; } // HR or Manager
        [ForeignKey("ApproverId")]
        public virtual Employee Approver { get; set; }
    }
}
