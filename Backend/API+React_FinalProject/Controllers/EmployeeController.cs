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
    public class EmployeeController : ControllerBase
    {
        private readonly IEmployeeService _employeeService;
        private readonly ILogger<EmployeeController> _logger;

        public EmployeeController(IEmployeeService employeeService, ILogger<EmployeeController> logger)
        {
            _employeeService = employeeService;
            _logger = logger;
        }

        // GET: api/employee
        [HttpGet]
        [Authorize(Roles = UserRoles.AdminHRManager)]
        public async Task<ActionResult<IEnumerable<EmployeeDto>>> GetAllEmployees()
        {
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Employee;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                int? managerId = null;
                
                if (userRole == UserRoles.Manager && int.TryParse(employeeIdClaim, out int empId))
                {
                    managerId = empId;
                }
                
                _logger.LogInformation("Retrieving employees for role: {UserRole}", userRole);
                var employees = await _employeeService.GetAllEmployeesAsync(userRole, managerId);
                return Ok(employees);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving employees");
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrieving + " employees", details = ex.Message });
            }
        }

        // GET: api/employee/{id}
        [HttpGet("{id}")]
        [Authorize] // Allow all authenticated users
        public async Task<ActionResult<EmployeeDto>> GetEmployeeById(int id)
        {
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Employee;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                
                // Allow employees to access only their own profile
                if (userRole == UserRoles.Employee)
                {
                    if (!int.TryParse(employeeIdClaim, out int userEmployeeId) || userEmployeeId != id)
                    {
                        return Forbid("You can only access your own profile");
                    }
                }
                
                _logger.LogInformation("Retrieving employee with ID: {EmployeeId}", id);
                var employee = await _employeeService.GetEmployeeByIdAsync(id);
                return Ok(employee);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Employee with ID {EmployeeId} not found", id);
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving employee with ID: {EmployeeId}", id);
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrieving + " employee", details = ex.Message });
            }
        }

        // PUT: api/employee/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = UserRoles.AdminHRManager)]
        public async Task<ActionResult<EmployeeDto>> UpdateEmployee(int id, [FromForm] UpdateEmployeeDto updateDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                _logger.LogInformation("Updating employee with ID: {EmployeeId}", id);
                var employee = await _employeeService.UpdateEmployeeAsync(id, updateDto);
                return Ok(employee);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Employee with ID {EmployeeId} not found for update", id);
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                _logger.LogWarning(ex, "Invalid argument for employee update with ID: {EmployeeId}", id);
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating employee with ID: {EmployeeId}", id);
                return StatusCode(500, new { message = ErrorMessages.ErrorUpdating + " employee", details = ex.Message });
            }
        }

        // PUT: api/employee/{id}/profile-picture
        [HttpPut("{id}/profile-picture")]
        [Authorize(Roles = UserRoles.AdminHRManager)]
        public async Task<ActionResult<EmployeeDto>> UpdateProfilePicture(int id, IFormFile profilePicture)
        {
            try
            {
                if (profilePicture == null || profilePicture.Length == 0)
                    return BadRequest(new { message = "Profile picture is required" });

                _logger.LogInformation("Updating profile picture for employee ID: {EmployeeId}", id);
                var employee = await _employeeService.UpdateEmployeeProfilePictureAsync(id, profilePicture);
                return Ok(employee);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Employee with ID {EmployeeId} not found for profile picture update", id);
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                _logger.LogWarning(ex, "Invalid profile picture for employee ID: {EmployeeId}", id);
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating profile picture for employee ID: {EmployeeId}", id);
                return StatusCode(500, new { message = ErrorMessages.ErrorUpdating + " profile picture", details = ex.Message });
            }
        }

        // DELETE: api/employee/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = UserRoles.AdminHRManager)]
        public async Task<ActionResult> DeleteEmployee(int id)
        {
            try
            {
                _logger.LogInformation("Deleting employee with ID: {EmployeeId}", id);
                var result = await _employeeService.DeleteEmployeeAsync(id);
                if (!result)
                {
                    _logger.LogWarning("Employee with ID {EmployeeId} not found for deletion", id);
                    return NotFound(new { message = ErrorMessages.EmployeeNotFound });
                }

                _logger.LogInformation("Successfully deleted employee with ID: {EmployeeId}", id);
                return Ok(new { message = SuccessMessages.EmployeeDeleted });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting employee with ID: {EmployeeId}", id);
                return StatusCode(500, new { message = ErrorMessages.ErrorDeleting + " employee", details = ex.Message });
            }
        }
    }
}