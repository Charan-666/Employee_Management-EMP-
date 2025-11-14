using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using API_React_FinalProject.Models.Enums;

namespace API_React_FinalProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class LeaveRequestController : ControllerBase
    {
        private readonly ILeaveRequestService _leaveRequestService;
        private readonly ILogger<LeaveRequestController> _logger;

        public LeaveRequestController(ILeaveRequestService leaveRequestService, ILogger<LeaveRequestController> logger)
        {
            _leaveRequestService = leaveRequestService;
            _logger = logger;
        }

        // POST: api/leaverequest
        [HttpPost]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<LeaveRequestDto>> CreateLeaveRequest([FromForm] CreateLeaveRequestDto createDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                _logger.LogInformation("Creating leave request for employee {EmployeeId}", employeeId);
                var result = await _leaveRequestService.CreateLeaveRequestAsync(employeeId, createDto);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Employee not found when creating leave request");
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating leave request");
                return StatusCode(500, new { message = ErrorMessages.ErrorCreatingLeaveRequest, details = ex.Message });
            }
        }

        // GET: api/leaverequest
        [HttpGet]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<IEnumerable<LeaveRequestDto>>> GetLeaveRequests()
        {
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Employee;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                _logger.LogInformation("Retrieving leave requests for role {UserRole}, employee {EmployeeId}", userRole, employeeId);
                var result = await _leaveRequestService.GetLeaveRequestsAsync(userRole, employeeId);
                _logger.LogInformation("Found {Count} leave requests for employee {EmployeeId}", result.Count(), employeeId);
                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Unauthorized access to leave requests");
                return Forbid(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving leave requests");
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrievingLeaveRequests, details = ex.Message });
            }
        }

        // PUT: api/leaverequest/{id}/status
        [HttpPut("{id}/status")]
        [Authorize(Roles = UserRoles.ManagerHRAdmin)]
        public async Task<ActionResult<LeaveRequestDto>> UpdateLeaveStatus(int id, [FromForm] UpdateLeaveStatusDto updateDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Manager;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                _logger.LogInformation("Updating leave request {LeaveRequestId} status by employee {EmployeeId}", id, employeeId);
                var result = await _leaveRequestService.UpdateLeaveStatusAsync(id, updateDto, userRole, employeeId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Leave request {LeaveRequestId} not found", id);
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Unauthorized access to update leave request {LeaveRequestId}", id);
                return Forbid(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating leave status for request {LeaveRequestId}", id);
                return StatusCode(500, new { message = ErrorMessages.ErrorUpdatingLeaveStatus, details = ex.Message });
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<LeaveRequestDto>> UpdateLeaveRequest(int id, [FromForm] CreateLeaveRequestDto updateDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                _logger.LogInformation("Updating leave request {LeaveRequestId} by employee {EmployeeId}", id, employeeId);
                var result = await _leaveRequestService.UpdateLeaveRequestAsync(id, updateDto, employeeId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Leave request {LeaveRequestId} not found", id);
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Unauthorized access to update leave request {LeaveRequestId}", id);
                return Forbid(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Invalid operation for leave request {LeaveRequestId}", id);
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating leave request {LeaveRequestId}", id);
                return StatusCode(500, new { message = "Error updating leave request", details = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult> DeleteLeaveRequest(int id)
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                _logger.LogInformation("Deleting leave request {LeaveRequestId} by employee {EmployeeId}", id, employeeId);
                var result = await _leaveRequestService.DeleteLeaveRequestAsync(id, employeeId);
                return Ok(new { message = "Leave request deleted successfully" });
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Leave request {LeaveRequestId} not found", id);
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Unauthorized access to delete leave request {LeaveRequestId}", id);
                return Forbid(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Invalid operation for leave request {LeaveRequestId}", id);
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting leave request {LeaveRequestId}", id);
                return StatusCode(500, new { message = "Error deleting leave request", details = ex.Message });
            }
        }

        // TEST ENDPOINT - Remove in production
        [HttpPost("test-manager-approved")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult> CreateTestManagerApprovedRequest()
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var createDto = new CreateLeaveRequestDto
                {
                    StartDate = DateTime.Now.AddDays(7),
                    EndDate = DateTime.Now.AddDays(9),
                    LeaveType = API_React_FinalProject.Models.Enums.LeaveType.Annual
                };

                var result = await _leaveRequestService.CreateLeaveRequestAsync(employeeId, createDto);
                
                // Immediately set to ManagerApproved for testing
                var updateDto = new UpdateLeaveStatusDto { Status = API_React_FinalProject.Models.Enums.RequestStatus.ManagerApproved };
                await _leaveRequestService.UpdateLeaveStatusAsync(result.LeaveRequestId, updateDto, UserRoles.Admin, employeeId);
                
                return Ok(new { message = "Test ManagerApproved request created", requestId = result.LeaveRequestId });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating test request");
                return StatusCode(500, new { message = "Error creating test request", details = ex.Message });
            }
        }
    }
}