using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API_React_FinalProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RealisticOnboardingController : ControllerBase
    {
        private readonly IRealisticOnboardingService _onboardingService;

        public RealisticOnboardingController(IRealisticOnboardingService onboardingService)
        {
            _onboardingService = onboardingService;
        }

        // Phase 1: HR/Admin initiates employee onboarding
        [HttpPost("initiate")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<OnboardingResponse>> InitiateOnboarding([FromForm] InitialOnboardingRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var result = await _onboardingService.InitiateOnboardingAsync(request);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ErrorMessages.ErrorCreating + " onboarding", details = ex.Message });
            }
        }

        // Phase 2: Employee completes their onboarding (no auth required - uses token)
        [HttpPost("complete")]
        [AllowAnonymous]
        public async Task<ActionResult<OnboardingResponse>> CompleteOnboarding([FromForm] CompleteOnboardingRequest request, IFormFile? profilePicture = null)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var result = await _onboardingService.CompleteOnboardingAsync(request, profilePicture);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ErrorMessages.ErrorUpdating + " onboarding", details = ex.Message });
            }
        }

        // Validate onboarding token
        [HttpGet("validate-token/{token}")]
        [AllowAnonymous]
        public async Task<ActionResult<bool>> ValidateToken(string token)
        {
            try
            {
                var isValid = await _onboardingService.ValidateOnboardingTokenAsync(token);
                return Ok(new { isValid });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrieving + " token validation", details = ex.Message });
            }
        }

        // Resend onboarding email
        [HttpPost("resend/{employeeId}")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<OnboardingResponse>> ResendOnboardingEmail(int employeeId)
        {
            try
            {
                var result = await _onboardingService.ResendOnboardingEmailAsync(employeeId);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ErrorMessages.ErrorUpdating + " onboarding email", details = ex.Message });
            }
        }
    }
}