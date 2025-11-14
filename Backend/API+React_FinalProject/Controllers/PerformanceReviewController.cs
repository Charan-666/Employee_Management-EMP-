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
    public class PerformanceReviewController : ControllerBase
    {
        private readonly IPerformanceReviewService _performanceReviewService;

        public PerformanceReviewController(IPerformanceReviewService performanceReviewService)
        {
            _performanceReviewService = performanceReviewService;
        }

        // POST: api/performancereview
        [HttpPost]
        [Authorize(Roles = UserRoles.ManagerHRAdmin)]
        public async Task<ActionResult<PerformanceReviewDto>> CreateReview([FromForm] CreatePerformanceReviewDto createDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var result = await _performanceReviewService.CreateReviewAsync(createDto);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating performance review", details = ex.Message });
            }
        }

        // GET: api/performancereview
        [HttpGet]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<IEnumerable<PerformanceReviewDto>>> GetReviews()
        {
            try
            {
                var userRole = User.FindFirst(ClaimTypes.Role)?.Value ?? UserRoles.Employee;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _performanceReviewService.GetReviewsAsync(userRole, employeeId);
                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving performance reviews", details = ex.Message });
            }
        }

        // GET: api/performancereview/{id}
        [HttpGet("{id}")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<PerformanceReviewDto>> GetReview(int id)
        {
            try
            {
                var userRole = User.FindFirst(ClaimTypes.Role)?.Value ?? UserRoles.Employee;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _performanceReviewService.GetReviewByIdAsync(id, userRole, employeeId);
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
                return StatusCode(500, new { message = "Error retrieving performance review", details = ex.Message });
            }
        }

        // GET: api/performancereview/employee/{employeeId}/summary
        [HttpGet("employee/{employeeId}/summary")]
        [Authorize(Roles = UserRoles.ManagerHRAdmin)]
        public async Task<ActionResult<EmployeePerformanceSummaryDto>> GetEmployeePerformanceSummary(int employeeId)
        {
            try
            {
                var result = await _performanceReviewService.GetEmployeePerformanceSummaryAsync(employeeId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving employee performance summary", details = ex.Message });
            }
        }
    }
}