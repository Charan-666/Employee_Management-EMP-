using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API_React_FinalProject.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = UserRoles.AdminHR)]
    public class DepartmentController : ControllerBase
    {
        private readonly IDepartmentService _departmentService;
        private readonly ILogger<DepartmentController> _logger;

        public DepartmentController(IDepartmentService departmentService, ILogger<DepartmentController> logger)
        {
            _departmentService = departmentService;
            _logger = logger;
        }

        [HttpGet]
        [Authorize(Roles = UserRoles.AllRoles)] // Allow all authenticated users to read departments
        public async Task<IActionResult> GetAllDepartments()
        {
            try
            {
                _logger.LogInformation("Retrieving all departments");
                var departments = await _departmentService.GetAllDepartmentsAsync();
                return Ok(departments);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving departments");
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrieving + " departments" });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetDepartmentById(int id)
        {
            try
            {
                _logger.LogInformation("Retrieving department with ID: {DepartmentId}", id);
                var department = await _departmentService.GetDepartmentByIdAsync(id);
                return Ok(department);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Department with ID {DepartmentId} not found", id);
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving department with ID: {DepartmentId}", id);
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrieving + " department" });
            }
        }

        [HttpPost]
        public async Task<IActionResult> CreateDepartment([FromBody] CreateDepartmentDto createDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                _logger.LogInformation("Creating new department: {DepartmentName}", createDto.Name);
                var department = await _departmentService.CreateDepartmentAsync(createDto);
                return CreatedAtAction(nameof(GetDepartmentById), new { id = department.DepartmentId }, department);
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Conflict creating department: {DepartmentName}", createDto.Name);
                return Conflict(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating department: {DepartmentName}", createDto.Name);
                return StatusCode(500, new { message = ErrorMessages.ErrorCreating + " department" });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDepartment(int id, [FromBody] UpdateDepartmentDto updateDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                _logger.LogInformation("Updating department with ID: {DepartmentId}", id);
                var department = await _departmentService.UpdateDepartmentAsync(id, updateDto);
                return Ok(department);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Department with ID {DepartmentId} not found for update", id);
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Conflict updating department with ID: {DepartmentId}", id);
                return Conflict(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating department with ID: {DepartmentId}", id);
                return StatusCode(500, new { message = ErrorMessages.ErrorUpdating + " department" });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDepartment(int id)
        {
            try
            {
                _logger.LogInformation("Deleting department with ID: {DepartmentId}", id);
                var result = await _departmentService.DeleteDepartmentAsync(id);
                if (!result)
                {
                    _logger.LogWarning("Department with ID {DepartmentId} not found for deletion", id);
                    return NotFound(new { message = ErrorMessages.DepartmentNotFound });
                }

                _logger.LogInformation("Successfully deleted department with ID: {DepartmentId}", id);
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting department with ID: {DepartmentId}", id);
                return StatusCode(500, new { message = ErrorMessages.ErrorDeleting + " department" });
            }
        }
    }
}