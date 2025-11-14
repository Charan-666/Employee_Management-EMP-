using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API_React_FinalProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class OffboardingController : ControllerBase
    {
        private readonly IOffboardingService _offboardingService;
        private readonly ILogger<OffboardingController> _logger;

        public OffboardingController(IOffboardingService offboardingService, ILogger<OffboardingController> logger)
        {
            _offboardingService = offboardingService;
            _logger = logger;
        }

        [HttpPost("submit-resignation")]
        public async Task<ActionResult<ResignationRequestDto>> SubmitResignation([FromBody] SubmitResignationDto resignationDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);
                    
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (string.IsNullOrEmpty(employeeIdClaim) || !int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = "Invalid employee ID in token" });
                    
                _logger.LogInformation("Employee {EmployeeId} submitting resignation", employeeId);
                
                var result = await _offboardingService.SubmitResignationAsync(resignationDto, employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error submitting resignation");
                return StatusCode(500, new { message = "Error submitting resignation" });
            }
        }

        [HttpGet("resignation-requests")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<IEnumerable<ResignationRequestDto>>> GetPendingResignationRequests()
        {
            try
            {
                _logger.LogInformation("Retrieving pending resignation requests");
                var result = await _offboardingService.GetPendingResignationRequestsAsync();
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving resignation requests");
                return StatusCode(500, new { message = "Error retrieving resignation requests" });
            }
        }

        [HttpPut("process-resignation/{resignationRequestId}")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<ResignationRequestDto>> ProcessResignationRequest(int resignationRequestId, [FromBody] ProcessResignationDto processDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);
                    
                var processedBy = int.Parse(User.FindFirst(CustomClaimTypes.EmployeeId)?.Value ?? AppSettings.DefaultEmployeeId);
                _logger.LogInformation("Processing resignation request {RequestId} by employee {ProcessedBy}", resignationRequestId, processedBy);
                
                var result = await _offboardingService.ProcessResignationRequestAsync(resignationRequestId, processDto.Status, processDto.ProcessingNotes, processedBy);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Resignation request {RequestId} not found", resignationRequestId);
                return NotFound(new { message = "Resignation request not found" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing resignation request {RequestId}", resignationRequestId);
                return StatusCode(500, new { message = "Error processing resignation request" });
            }
        }

        [HttpPost("initiate")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<OffboardingResponseDto>> InitiateOffboarding([FromForm] InitiateOffboardingDto offboardingDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);
                    
                var initiatedBy = int.Parse(User.FindFirst(CustomClaimTypes.EmployeeId)?.Value ?? AppSettings.DefaultEmployeeId);
                _logger.LogInformation("Initiating offboarding for employee {EmployeeId} by {InitiatedBy}", offboardingDto.EmployeeId, initiatedBy);
                
                var result = await _offboardingService.InitiateOffboardingAsync(offboardingDto, initiatedBy);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error initiating offboarding");
                return StatusCode(500, new { message = "Error initiating offboarding" });
            }
        }

        [HttpGet("calculate-settlement/{employeeId}")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<FinalSettlementDto>> CalculateFinalSettlement(int employeeId, [FromQuery] DateTime lastWorkingDay)
        {
            try
            {
                _logger.LogInformation("Calculating final settlement for employee {EmployeeId}", employeeId);
                var result = await _offboardingService.CalculateFinalSettlementAsync(employeeId, lastWorkingDay);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Employee {EmployeeId} not found for settlement calculation", employeeId);
                return NotFound(new { message = "Employee not found" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error calculating settlement for employee {EmployeeId}", employeeId);
                return StatusCode(500, new { message = "Error calculating final settlement" });
            }
        }

        [HttpGet("requests")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<IEnumerable<OffboardingResponseDto>>> GetOffboardingRequests()
        {
            try
            {
                _logger.LogInformation("Retrieving offboarding requests");
                var result = await _offboardingService.GetOffboardingRequestsAsync();
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving offboarding requests");
                return StatusCode(500, new { message = "Error retrieving offboarding requests" });
            }
        }

        [HttpGet("employee/{employeeId}/status")]
        public async Task<ActionResult<OffboardingResponseDto>> GetEmployeeOffboardingStatus(int employeeId)
        {
            try
            {
                var currentEmployeeId = int.Parse(User.FindFirst(CustomClaimTypes.EmployeeId)?.Value ?? AppSettings.DefaultEmployeeId);
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Employee;

                if (employeeId != currentEmployeeId && userRole != UserRoles.HR && userRole != UserRoles.Admin)
                    return Forbid();

                _logger.LogInformation("Retrieving offboarding status for employee {EmployeeId}", employeeId);
                var result = await _offboardingService.GetEmployeeOffboardingStatusAsync(employeeId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Employee {EmployeeId} offboarding status not found", employeeId);
                return NotFound(new { message = "Offboarding status not found" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving offboarding status for employee {EmployeeId}", employeeId);
                return StatusCode(500, new { message = "Error retrieving offboarding status" });
            }
        }

        [HttpGet("my-resignation-requests")]
        public async Task<ActionResult<IEnumerable<ResignationRequestDto>>> GetMyResignationRequests()
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (string.IsNullOrEmpty(employeeIdClaim) || !int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = "Invalid employee ID in token" });
                    
                _logger.LogInformation("Employee {EmployeeId} retrieving own resignation requests", employeeId);
                
                var result = await _offboardingService.GetEmployeeResignationRequestsAsync(employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving own resignation requests");
                return StatusCode(500, new { message = "Error retrieving resignation requests" });
            }
        }

        [HttpGet("my-status")]
        public async Task<ActionResult<OffboardingResponseDto>> GetMyOffboardingStatus()
        {
            var employeeId = int.Parse(User.FindFirst(CustomClaimTypes.EmployeeId)?.Value ?? AppSettings.DefaultEmployeeId);
            try
            {
                _logger.LogInformation("Employee {EmployeeId} retrieving own offboarding status", employeeId);
                
                var result = await _offboardingService.GetEmployeeOffboardingStatusAsync(employeeId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Employee {EmployeeId} offboarding status not found", employeeId);
                return NotFound(new { message = "No offboarding status found" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving own offboarding status");
                return StatusCode(500, new { message = "Error retrieving offboarding status" });
            }
        }
    }
}