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
    [Authorize(Roles = UserRoles.AllRoles)]
    public class AttendanceController : ControllerBase
    {
        private readonly IAttendanceService _attendanceService;

        public AttendanceController(IAttendanceService attendanceService)
        {
            _attendanceService = attendanceService;
        }

        // POST: api/attendance/checkinout
        [HttpPost("checkinout")]
        public async Task<ActionResult<CheckInOutResponseDto>> CheckInOut()
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _attendanceService.CheckInOutAsync(employeeId);
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ErrorMessages.ErrorUpdating + " attendance", details = ex.Message });
            }
        }

        // GET: api/attendance/stats
        [HttpGet("stats")]
        public async Task<ActionResult<AttendanceStatsDto>> GetAttendanceStats()
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var stats = await _attendanceService.GetAttendanceStatsAsync(employeeId);
                return Ok(stats);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching attendance stats", details = ex.Message });
            }
        }

        // GET: api/attendance/today
        [HttpGet("today")]
        public async Task<ActionResult<AttendanceDto>> GetTodayAttendance()
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var attendance = await _attendanceService.GetTodayAttendanceAsync(employeeId);
                return Ok(attendance);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching today's attendance", details = ex.Message });
            }
        }
    }
}