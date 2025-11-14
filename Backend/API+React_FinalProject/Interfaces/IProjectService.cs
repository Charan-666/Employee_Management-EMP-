using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface IProjectService
    {
        Task<ProjectDto> CreateProjectAsync(CreateProjectDto createDto, int creatorEmployeeId);
        Task<ProjectDto> UpdateProjectAsync(int projectId, UpdateProjectDto updateDto);
        Task<bool> DeleteProjectAsync(int projectId);
        Task<IEnumerable<ProjectDto>> GetProjectsAsync(string userRole, int employeeId);
        Task<ProjectDto> GetProjectByIdAsync(int projectId, string userRole, int employeeId);
        Task<ProjectDto> UpdateProjectStatusAsync(int projectId, UpdateProjectStatusDto updateDto, string userRole, int employeeId);
        Task<ProjectDto> AssignEmployeeAsync(int projectId, AssignEmployeeDto assignDto, string userRole, int employeeId);
        Task<ProjectDto> ReleaseEmployeeAsync(int projectId, int employeeId, string userRole, int currentUserId);
        Task<IEnumerable<ProjectDto>> GetEmployeeProjectHistoryAsync(int employeeId);
        Task<EmployeeProjectPerformanceDto> GetEmployeeProjectPerformanceAsync(int employeeId);
    }
}