using API_React_FinalProject.Constants;
using API_React_FinalProject.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API_React_FinalProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _dashboardService;

        public DashboardController(IDashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        [HttpGet("admin-stats")]
        [Authorize(Roles = UserRoles.Admin)]
        public async Task<ActionResult> GetAdminStats()
        {
            var stats = await _dashboardService.GetAdminStatsAsync();
            return Ok(stats);
        }

        [HttpGet("hr-stats")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult> GetHRStats()
        {
            var stats = await _dashboardService.GetHRStatsAsync();
            return Ok(stats);
        }

        [HttpGet("manager-stats")]
        [Authorize(Roles = UserRoles.AdminHRManager)]
        public async Task<ActionResult> GetManagerStats()
        {
            var employeeId = int.Parse(User.FindFirst(CustomClaimTypes.EmployeeId)?.Value ?? "0");
            var stats = await _dashboardService.GetManagerStatsAsync(employeeId);
            return Ok(stats);
        }
    }
}