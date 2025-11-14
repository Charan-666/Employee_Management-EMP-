using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface IAttendanceService
    {
        Task<CheckInOutResponseDto> CheckInOutAsync(int employeeId);
        Task<AttendanceStatsDto> GetAttendanceStatsAsync(int employeeId);
        Task<AttendanceDto?> GetTodayAttendanceAsync(int employeeId);
    }
}