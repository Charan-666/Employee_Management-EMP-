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
    public class DesignationController : ControllerBase
    {
        private readonly IDesignationService _designationService;

        public DesignationController(IDesignationService designationService)
        {
            _designationService = designationService;
        }

        [HttpGet]
        [Authorize(Roles = UserRoles.AllRoles)] // Allow all authenticated users to read designations
        public async Task<IActionResult> GetAllDesignations()
        {
            try
            {
                var designations = await _designationService.GetAllDesignationsAsync();
                return Ok(designations);
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrieving + " designations" });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetDesignationById(int id)
        {
            try
            {
                var designation = await _designationService.GetDesignationByIdAsync(id);
                return Ok(designation);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrieving + " designation" });
            }
        }

        [HttpPost]
        public async Task<IActionResult> CreateDesignation([FromBody] CreateDesignationDto createDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var designation = await _designationService.CreateDesignationAsync(createDto);
                return CreatedAtAction(nameof(GetDesignationById), new { id = designation.DesignationId }, designation);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = ErrorMessages.ErrorCreating + " designation" });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDesignation(int id, [FromBody] UpdateDesignationDto updateDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
                
            try
            {
                var designation = await _designationService.UpdateDesignationAsync(id, updateDto);
                return Ok(designation);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = ErrorMessages.ErrorUpdating + " designation" });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDesignation(int id)
        {
            try
            {
                var result = await _designationService.DeleteDesignationAsync(id);
                if (!result)
                    return NotFound(new { message = "Designation not found" });

                return NoContent();
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = ErrorMessages.ErrorDeleting + " designation" });
            }
        }
    }
}