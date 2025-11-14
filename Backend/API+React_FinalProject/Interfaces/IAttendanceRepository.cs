using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface IAttendanceRepository : IGenericRepository<Attendance>
    {
        Task<Attendance?> GetTodayAttendanceAsync(int employeeId, DateTime date);
    }
}