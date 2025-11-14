using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface ILeaveRequestService
    {
        Task<LeaveRequestDto> CreateLeaveRequestAsync(int employeeId, CreateLeaveRequestDto createDto);
        Task<IEnumerable<LeaveRequestDto>> GetLeaveRequestsAsync(string userRole, int employeeId);
        Task<LeaveRequestDto> UpdateLeaveStatusAsync(int leaveRequestId, UpdateLeaveStatusDto updateDto, string userRole, int employeeId);
        Task<LeaveRequestDto> UpdateLeaveRequestAsync(int leaveRequestId, CreateLeaveRequestDto updateDto, int employeeId);
        Task<bool> DeleteLeaveRequestAsync(int leaveRequestId, int employeeId);
    }
}