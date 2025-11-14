using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Dtos
{
    public class CreateProjectDto
    {
        [Required]
        [MaxLength(150)]
        public string Name { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        public DateTime? EndDate { get; set; }

        public int? ProjectManagerId { get; set; }
    }

    public class ProjectDto
    {
        public int ProjectId { get; set; }
        public string Name { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public ProjectStatus Status { get; set; }
        public string StatusText => Status.ToString();
        public int? ProjectManagerId { get; set; }
        public string ProjectManagerName { get; set; }
        public List<ProjectTeamMemberDto> TeamMembers { get; set; } = new();
    }

    public class ProjectTeamMemberDto
    {
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public string RoleOnProject { get; set; }
        public DateTime AssignmentDate { get; set; }
        public DateTime? ReleaseDate { get; set; }
        public bool IsActive => !ReleaseDate.HasValue;
    }

    public class AssignEmployeeDto
    {
        [Required]
        public int EmployeeId { get; set; }

        [Required]
        [MaxLength(100)]
        public string RoleOnProject { get; set; }
    }

    public class UpdateProjectDto
    {
        [Required]
        [MaxLength(150)]
        public string Name { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        public DateTime? EndDate { get; set; }

        public ProjectStatus? Status { get; set; }
    }

    public class UpdateProjectStatusDto
    {
        [Required]
        public ProjectStatus Status { get; set; }
    }

    public class EmployeeProjectPerformanceDto
    {
        public int EmployeeId { get; set; }
        public int TotalProjects { get; set; }
        public int CompletedProjects { get; set; }
        public int ActiveProjects { get; set; }
        public double OnTimeCompletionRate { get; set; }
        public IEnumerable<ProjectDto> ProjectHistory { get; set; } = new List<ProjectDto>();
    }
}