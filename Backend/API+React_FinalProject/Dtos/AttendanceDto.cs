using API_React_FinalProject.Models.Enums;

namespace API_React_FinalProject.Dtos
{
    public class AttendanceDto
    {
        public int AttendanceId { get; set; }
        public int EmployeeId { get; set; }
        public DateTime CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; }
        public TimeSpan? Overtime { get; set; }
        public AttendanceStatus Status { get; set; }
        public string StatusText => Status.ToString();
    }

    public class CheckInOutResponseDto
    {
        public string Action { get; set; } // "CheckIn" or "CheckOut"
        public DateTime Timestamp { get; set; }
        public string Message { get; set; }
        public AttendanceDto Attendance { get; set; }
    }

    public class AttendanceStatsDto
    {
        public int TotalDays { get; set; }
        public int PresentDays { get; set; }
        public int LateDays { get; set; }
        public int AbsentDays { get; set; }
        public double TotalHours { get; set; }
        public double AvgHours { get; set; }
        public double OvertimeHours { get; set; }
        public List<WeeklyAttendanceDto> WeeklyData { get; set; } = new();
    }

    public class WeeklyAttendanceDto
    {
        public string Day { get; set; }
        public double Hours { get; set; }
        public string Status { get; set; }
    }
}