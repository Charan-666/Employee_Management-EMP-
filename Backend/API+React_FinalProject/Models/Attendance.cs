using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Models
{
    public class Attendance
    {
        public int AttendanceId { get; set; }

        public int EmployeeId { get; set; }
        public virtual Employee Employee { get; set; }

        public DateTime CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; } // Nullable if not checked out

        public TimeSpan? Overtime { get; set; } // Calculated field

        [MaxLength(50)]
        public AttendanceStatus Status { get; set; }
    }
}
