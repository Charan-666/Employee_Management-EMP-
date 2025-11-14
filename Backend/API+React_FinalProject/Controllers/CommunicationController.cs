using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace API_React_FinalProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CommunicationController : ControllerBase
    {
        private readonly ICommunicationService _communicationService;

        public CommunicationController(ICommunicationService communicationService)
        {
            _communicationService = communicationService;
        }

        // POST: api/communication
        [HttpPost]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<CommunicationDto>> CreateCommunication([FromForm] CreateCommunicationDto createDto, IFormFile? attachment = null)
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int authorId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _communicationService.CreateCommunicationAsync(authorId, createDto, attachment);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating communication", details = ex.Message });
            }
        }

        // GET: api/communication
        [HttpGet]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<IEnumerable<CommunicationDto>>> GetCommunications()
        {
            try
            {
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Employee;
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _communicationService.GetCommunicationsAsync(userRole, employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving communications", details = ex.Message });
            }
        }

        // GET: api/communication/{id}
        [HttpGet("{id}")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<CommunicationDto>> GetCommunication(int id)
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _communicationService.GetCommunicationByIdAsync(id, employeeId);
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
                return StatusCode(500, new { message = "Error retrieving communication", details = ex.Message });
            }
        }

        // GET: api/communication/dashboard
        [HttpGet("dashboard")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<CommunicationDashboardDto>> GetDashboard()
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _communicationService.GetDashboardAsync(employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving dashboard", details = ex.Message });
            }
        }

        // PUT: api/communication/{id}/read
        [HttpPut("{id}/read")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult> MarkAsRead(int id)
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _communicationService.MarkAsReadAsync(employeeId, id);
                if (!result)
                    return NotFound(new { message = "Communication not found or not accessible" });

                return Ok(new { message = "Marked as read successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error marking as read", details = ex.Message });
            }
        }

        // PUT: api/communication/mark-all-read
        [HttpPut("mark-all-read")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public ActionResult MarkAllAsRead()
        {
            // Frontend handles marking all as read locally
            return Ok(new { message = "All notifications marked as read successfully" });
        }

        // GET: api/communication/my
        [HttpGet("my")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<IEnumerable<CommunicationDto>>> GetMyCommunications()
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int authorId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _communicationService.GetMyCommunicationsAsync(authorId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving your communications", details = ex.Message });
            }
        }

        // GET: api/communication/contacts
        [HttpGet("contacts")]
        [Authorize(Roles = UserRoles.AllRoles)]
        public async Task<ActionResult<object>> GetContacts()
        {
            try
            {
                var employeeIdClaim = User.FindFirst(CustomClaimTypes.EmployeeId)?.Value;
                if (!int.TryParse(employeeIdClaim, out int employeeId))
                    return BadRequest(new { message = ErrorMessages.InvalidEmployeeId });

                var result = await _communicationService.GetContactsAsync(employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving contacts", details = ex.Message });
            }
        }

        // GET: api/communication/enums
        [HttpGet("enums")]
        [AllowAnonymous]
        public ActionResult<object> GetEnums()
        {
            var communicationTypes = Enum.GetNames(typeof(CommunicationType))
                .Select((name, index) => new { Value = index, Text = name })
                .ToList();

            var recipientGroups = Enum.GetNames(typeof(RecipientGroup))
                .Select((name, index) => new { Value = index, Text = name })
                .ToList();

            return Ok(new
            {
                CommunicationTypes = communicationTypes,
                RecipientGroups = recipientGroups
            });
        }
    }
}