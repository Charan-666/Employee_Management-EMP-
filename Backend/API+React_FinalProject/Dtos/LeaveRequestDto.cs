using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Dtos
{
    public class CreateLeaveRequestDto
    {
        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        [Required]
        public LeaveType LeaveType { get; set; }
    }

    public class LeaveRequestDto
    {
        public int LeaveRequestId { get; set; }
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public LeaveType LeaveType { get; set; }
        public string LeaveTypeText => LeaveType.ToString();
        public RequestStatus Status { get; set; }
        public string StatusText => Status.ToString();
        public int? ApproverId { get; set; }
        public string ApproverName { get; set; }
    }

    public class UpdateLeaveStatusDto
    {
        [Required]
        public RequestStatus Status { get; set; }
    }
}