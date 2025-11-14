using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace API_React_FinalProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProjectController : ControllerBase
    {
        private readonly IProjectService _projectService;

        public ProjectController(IProjectService projectService)
        {
            _projectService = projectService;
        }

        // POST: api/project
        [HttpPost]
        [Authorize(Roles = UserRoles.ManagerAdmin)]
        public async Task<ActionResult<ProjectDto>> CreateProject([FromBody] CreateProjectDto createDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _projectService.CreateProjectAsync(createDto, employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating project", details = ex.Message });
            }
        }

        // GET: api/project
        [HttpGet]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<IEnumerable<ProjectDto>>> GetProjects()
        {
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Employee;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _projectService.GetProjectsAsync(userRole, employeeId);
                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving projects", details = ex.Message });
            }
        }

        // GET: api/project/{id}
        [HttpGet("{id}")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<ProjectDto>> GetProject(int id)
        {
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Employee;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _projectService.GetProjectByIdAsync(id, userRole, employeeId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving project", details = ex.Message });
            }
        }

        // PUT: api/project/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = UserRoles.ManagerAdmin)]
        public async Task<ActionResult<ProjectDto>> UpdateProject(int id, [FromBody] UpdateProjectDto updateDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var result = await _projectService.UpdateProjectAsync(id, updateDto);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating project", details = ex.Message });
            }
        }

        // DELETE: api/project/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = UserRoles.ManagerAdmin)]
        public async Task<ActionResult> DeleteProject(int id)
        {
            try
            {
                var result = await _projectService.DeleteProjectAsync(id);
                if (!result)
                    return NotFound(new { message = "Project not found" });
                    
                return Ok(new { message = "Project deleted successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error deleting project", details = ex.Message });
            }
        }

        // PUT: api/project/{id}/status
        [HttpPut("{id}/status")]
        [Authorize(Roles = UserRoles.ManagerHRAdmin)]
        public async Task<ActionResult<ProjectDto>> UpdateProjectStatus(int id, [FromBody] UpdateProjectStatusDto updateDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Manager;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _projectService.UpdateProjectStatusAsync(id, updateDto, userRole, employeeId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating project status", details = ex.Message });
            }
        }

        // POST: api/project/{id}/assign
        [HttpPost("{id}/assign")]
        [Authorize(Roles = UserRoles.ManagerHRAdmin)]
        public async Task<ActionResult<ProjectDto>> AssignEmployee(int id, [FromBody] AssignEmployeeDto assignDto)
        {
            Console.WriteLine($"Controller received: ProjectId={id}, EmployeeId={assignDto?.EmployeeId}, Role={assignDto?.RoleOnProject}");
            
            if (!ModelState.IsValid)
            {
                Console.WriteLine("ModelState validation failed:");
                foreach (var error in ModelState)
                {
                    Console.WriteLine($"Key: {error.Key}, Errors: {string.Join(", ", error.Value.Errors.Select(e => e.ErrorMessage))}");
                }
                return BadRequest(ModelState);
            }
                
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Manager;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _projectService.AssignEmployeeAsync(id, assignDto, userRole, employeeId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error assigning employee", details = ex.Message });
            }
        }

        // DELETE: api/project/{id}/release/{employeeId}
        [HttpDelete("{id}/release/{employeeId}")]
        [Authorize(Roles = UserRoles.ManagerHRAdmin)]
        public async Task<ActionResult<ProjectDto>> ReleaseEmployee(int id, int employeeId)
        {
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Manager;
                var currentUserIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(currentUserIdClaim, out int currentUserId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _projectService.ReleaseEmployeeAsync(id, employeeId, userRole, currentUserId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error releasing employee", details = ex.Message });
            }
        }

        // GET: api/project/employee/{employeeId}
        [HttpGet("employee/{employeeId}")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<IEnumerable<ProjectDto>>> GetEmployeeProjects(int employeeId)
        {
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Employee;
                var currentEmployeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(currentEmployeeIdClaim, out int currentEmployeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                // Allow employees to view their own projects, managers/HR/Admin can view any
                if (userRole == UserRoles.Employee && currentEmployeeId != employeeId)
                    return Forbid("You can only view your own projects");

                var result = await _projectService.GetEmployeeProjectHistoryAsync(employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving employee projects", details = ex.Message });
            }
        }

        // GET: api/project/employee/{employeeId}/history
        [HttpGet("employee/{employeeId}/history")]
        [Authorize(Roles = UserRoles.ManagerHRAdmin)]
        public async Task<ActionResult<IEnumerable<ProjectDto>>> GetEmployeeProjectHistory(int employeeId)
        {
            try
            {
                var result = await _projectService.GetEmployeeProjectHistoryAsync(employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving employee project history", details = ex.Message });
            }
        }

        // GET: api/project/employee/{employeeId}/performance
        [HttpGet("employee/{employeeId}/performance")]
        [Authorize(Roles = UserRoles.ManagerHRAdmin)]
        public async Task<ActionResult<object>> GetEmployeeProjectPerformance(int employeeId)
        {
            try
            {
                var result = await _projectService.GetEmployeeProjectPerformanceAsync(employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving employee performance metrics", details = ex.Message });
            }
        }
    }
}