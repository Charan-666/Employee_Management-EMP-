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
    public class ExpenseClaimController : ControllerBase
    {
        private readonly IExpenseClaimService _expenseClaimService;
        private readonly ILogger<ExpenseClaimController> _logger;

        public ExpenseClaimController(IExpenseClaimService expenseClaimService, ILogger<ExpenseClaimController> logger)
        {
            _expenseClaimService = expenseClaimService;
            _logger = logger;
        }

        [HttpPost("medical")]
        public async Task<ActionResult<MedicalClaimResponseDto>> CreateMedicalClaim([FromForm] CreateMedicalClaimDto createDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var employeeId = int.Parse(User.FindFirst("EmployeeId")?.Value ?? "0");
                _logger.LogInformation("Creating medical claim for employee {EmployeeId}", employeeId);
                
                var result = await _expenseClaimService.CreateMedicalClaimAsync(createDto, employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating medical claim");
                return StatusCode(500, new { message = "Error creating medical claim" });
            }
        }

        [HttpPost("travel")]
        public async Task<ActionResult<TravelClaimResponseDto>> CreateTravelClaim([FromForm] CreateTravelClaimDto createDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var employeeId = int.Parse(User.FindFirst("EmployeeId")?.Value ?? "0");
                _logger.LogInformation("Creating travel claim for employee {EmployeeId}", employeeId);
                
                var result = await _expenseClaimService.CreateTravelClaimAsync(createDto, employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating travel claim");
                return StatusCode(500, new { message = "Error creating travel claim" });
            }
        }

        [HttpPost("education")]
        public async Task<ActionResult<EducationClaimResponseDto>> CreateEducationClaim([FromForm] CreateEducationClaimDto createDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var employeeId = int.Parse(User.FindFirst("EmployeeId")?.Value ?? "0");
                _logger.LogInformation("Creating education claim for employee {EmployeeId}", employeeId);
                
                var result = await _expenseClaimService.CreateEducationClaimAsync(createDto, employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating education claim");
                return StatusCode(500, new { message = "Error creating education claim" });
            }
        }

        [HttpPost("miscellaneous")]
        public async Task<ActionResult<MiscellaneousClaimResponseDto>> CreateMiscellaneousClaim([FromForm] CreateMiscellaneousClaimDto createDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var employeeId = int.Parse(User.FindFirst("EmployeeId")?.Value ?? "0");
                _logger.LogInformation("Creating miscellaneous claim for employee {EmployeeId}", employeeId);
                
                var result = await _expenseClaimService.CreateMiscellaneousClaimAsync(createDto, employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating miscellaneous claim");
                return StatusCode(500, new { message = "Error creating miscellaneous claim" });
            }
        }

        [HttpGet("my-claims")]
        public async Task<ActionResult<IEnumerable<ExpenseClaimDto>>> GetMyClaims()
        {
            try
            {
                var employeeId = int.Parse(User.FindFirst("EmployeeId")?.Value ?? "0");
                _logger.LogInformation("Retrieving claims for employee {EmployeeId}", employeeId);
                
                var claims = await _expenseClaimService.GetEmployeeClaimsAsync(employeeId);
                return Ok(claims);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving employee claims");
                return StatusCode(500, new { message = "Error retrieving claims" });
            }
        }

        [HttpGet("pending-approvals")]
        [Authorize(Roles = "Manager,HR,Admin")]
        public async Task<ActionResult<IEnumerable<ExpenseClaimDto>>> GetPendingApprovals()
        {
            try
            {
                var managerId = int.Parse(User.FindFirst("EmployeeId")?.Value ?? "0");
                _logger.LogInformation("Retrieving pending approvals for manager {ManagerId}", managerId);
                
                var claims = await _expenseClaimService.GetPendingClaimsForManagerAsync(managerId);
                return Ok(claims);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving pending approvals");
                return StatusCode(500, new { message = "Error retrieving pending approvals" });
            }
        }

        [HttpGet("pending-payments")]
        [Authorize(Roles = "HR,Admin")]
        public async Task<ActionResult<IEnumerable<ExpenseClaimDto>>> GetPendingPayments()
        {
            try
            {
                _logger.LogInformation("Retrieving pending payments for HR");
                var claims = await _expenseClaimService.GetPendingClaimsForHRAsync();
                return Ok(claims);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving pending payments");
                return StatusCode(500, new { message = "Error retrieving pending payments" });
            }
        }

        [HttpPut("{id}/approve")]
        [Authorize(Roles = "Manager,HR,Admin")]
        public async Task<ActionResult<ExpenseClaimDto>> ApproveOrRejectClaim(int id, [FromForm] ApproveExpenseClaimDto approveDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var approverId = int.Parse(User.FindFirst("EmployeeId")?.Value ?? "0");
                _logger.LogInformation("Approving/rejecting claim {ClaimId} by manager {ManagerId}", id, approverId);
                
                var result = await _expenseClaimService.ApproveOrRejectClaimAsync(id, approveDto, approverId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Claim {ClaimId} not found", id);
                return NotFound(new { message = "Claim not found" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error approving/rejecting claim {ClaimId}", id);
                return StatusCode(500, new { message = "Error processing claim approval" });
            }
        }

        [HttpPut("{id}/payment-status")]
        [Authorize(Roles = "HR,Admin")]
        public async Task<ActionResult<ExpenseClaimDto>> UpdatePaymentStatus(int id, [FromForm] UpdatePaymentStatusDto updateDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                _logger.LogInformation("Updating payment status for claim {ClaimId}", id);
                var result = await _expenseClaimService.UpdatePaymentStatusAsync(id, updateDto);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Claim {ClaimId} not found for payment update", id);
                return NotFound(new { message = "Claim not found" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating payment status for claim {ClaimId}", id);
                return StatusCode(500, new { message = "Error updating payment status" });
            }
        }

        [HttpGet("{id}/document/view")]
        public async Task<ActionResult> ViewClaimDocument(int id)
        {
            try
            {
                var requesterId = int.Parse(User.FindFirst("EmployeeId")?.Value ?? "0");
                _logger.LogInformation("Viewing document for claim {ClaimId} by employee {EmployeeId}", id, requesterId);
                
                var document = await _expenseClaimService.GetClaimDocumentAsync(id, requesterId);
                
                if (document == null || document.Length == 0)
                {
                    _logger.LogWarning("Document not found for claim {ClaimId}", id);
                    return NotFound(new { message = "Document not found" });
                }
                
                // Determine content type based on file signature
                string contentType = GetContentType(document);
                
                // Set proper headers for inline viewing
                Response.Headers.Add("Content-Disposition", "inline");
                Response.Headers.Add("Cache-Control", "no-cache");
                
                return File(document, contentType);
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Unauthorized access to document for claim {ClaimId}", id);
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error viewing document for claim {ClaimId}", id);
                return StatusCode(500, new { message = "Error viewing document" });
            }
        }

        [HttpGet("{id}/document/download")]
        public async Task<ActionResult> DownloadClaimDocument(int id)
        {
            try
            {
                var requesterId = int.Parse(User.FindFirst("EmployeeId")?.Value ?? "0");
                _logger.LogInformation("Downloading document for claim {ClaimId} by employee {EmployeeId}", id, requesterId);
                
                var document = await _expenseClaimService.GetClaimDocumentAsync(id, requesterId);
                
                if (document == null || document.Length == 0)
                {
                    _logger.LogWarning("Document not found for claim {ClaimId}", id);
                    return NotFound(new { message = "Document not found" });
                }
                
                // Determine content type and file extension
                string contentType = GetContentType(document);
                string extension = GetFileExtension(contentType);
                string filename = $"claim-{id}-document{extension}";
                
                // Set proper headers for download
                Response.Headers.Add("Content-Disposition", $"attachment; filename=\"{filename}\"");
                Response.Headers.Add("Content-Length", document.Length.ToString());
                Response.Headers.Add("Cache-Control", "no-cache");
                
                return File(document, contentType, filename);
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Unauthorized access to document for claim {ClaimId}", id);
                return Forbid();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error downloading document for claim {ClaimId}", id);
                return StatusCode(500, new { message = "Error downloading document" });
            }
        }
        
        private string GetContentType(byte[] fileBytes)
        {
            if (fileBytes == null || fileBytes.Length < 4) 
                return "application/octet-stream";
            
            // Check file signatures (magic numbers)
            // PDF: %PDF
            if (fileBytes.Length >= 4 && 
                fileBytes[0] == 0x25 && fileBytes[1] == 0x50 && 
                fileBytes[2] == 0x44 && fileBytes[3] == 0x46)
                return "application/pdf";
            
            // JPEG: FF D8 FF
            if (fileBytes.Length >= 3 && 
                fileBytes[0] == 0xFF && fileBytes[1] == 0xD8 && fileBytes[2] == 0xFF)
                return "image/jpeg";
            
            // PNG: 89 50 4E 47
            if (fileBytes.Length >= 8 && 
                fileBytes[0] == 0x89 && fileBytes[1] == 0x50 && 
                fileBytes[2] == 0x4E && fileBytes[3] == 0x47 &&
                fileBytes[4] == 0x0D && fileBytes[5] == 0x0A &&
                fileBytes[6] == 0x1A && fileBytes[7] == 0x0A)
                return "image/png";
            
            // GIF: GIF87a or GIF89a
            if (fileBytes.Length >= 6 && 
                fileBytes[0] == 0x47 && fileBytes[1] == 0x49 && fileBytes[2] == 0x46)
                return "image/gif";
            
            // BMP: BM
            if (fileBytes.Length >= 2 && 
                fileBytes[0] == 0x42 && fileBytes[1] == 0x4D)
                return "image/bmp";
            
            return "application/octet-stream";
        }
        
        private string GetFileExtension(string contentType)
        {
            return contentType switch
            {
                "application/pdf" => ".pdf",
                "image/jpeg" => ".jpg",
                "image/png" => ".png",
                "image/gif" => ".gif",
                "image/bmp" => ".bmp",
                _ => ".bin"
            };
        }
    }
}