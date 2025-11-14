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
    public class PayrollController : ControllerBase
    {
        private readonly IPayrollService _payrollService;
        private readonly ILogger<PayrollController> _logger;

        public PayrollController(IPayrollService payrollService, ILogger<PayrollController> logger)
        {
            _payrollService = payrollService;
            _logger = logger;
        }

        [HttpPost("generate")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<PayrollSummaryDto>> GeneratePayroll([FromForm] GeneratePayrollDto generateDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);
                    
                _logger.LogInformation("Generating payroll for period {StartDate} to {EndDate}", generateDto.PayPeriodStart, generateDto.PayPeriodEnd);
                var result = await _payrollService.GeneratePayrollAsync(generateDto);
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Invalid payroll generation request");
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating payroll");
                return StatusCode(500, new { message = ErrorMessages.ErrorGeneratingPayroll });
            }
        }

        [HttpGet("summary")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<PayrollSummaryDto>> GetPayrollSummary([FromQuery] DateTime payPeriodStart, [FromQuery] DateTime payPeriodEnd)
        {
            try
            {
                _logger.LogInformation("Retrieving payroll summary for {StartDate} to {EndDate}", payPeriodStart, payPeriodEnd);
                var result = await _payrollService.GetPayrollSummaryAsync(payPeriodStart, payPeriodEnd);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving payroll summary");
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrievingPayroll + " summary" });
            }
        }

        [HttpGet("employee/{employeeId}")]
        public async Task<ActionResult<PayrollRecordDto>> GetEmployeePayroll(int employeeId, [FromQuery] DateTime payPeriodStart, [FromQuery] DateTime payPeriodEnd)
        {
            try
            {
                var currentEmployeeId = int.Parse(User.FindFirst(CustomClaimTypes.EmployeeId)?.Value ?? AppSettings.DefaultEmployeeId);
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Employee;

                if (employeeId != currentEmployeeId && userRole != UserRoles.HR && userRole != UserRoles.Admin)
                    return Forbid();

                _logger.LogInformation("Retrieving payroll for employee {EmployeeId}", employeeId);
                var result = await _payrollService.GetEmployeePayrollAsync(employeeId, payPeriodStart, payPeriodEnd);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Payroll not found for employee {EmployeeId}", employeeId);
                return NotFound(new { message = ErrorMessages.PayrollRecordNotFound });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving payroll for employee {EmployeeId}", employeeId);
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrievingPayroll });
            }
        }

        [HttpGet("employee/{employeeId}/history")]
        public async Task<ActionResult<IEnumerable<PayrollRecordDto>>> GetEmployeePayrollHistory(int employeeId)
        {
            try
            {
                var currentEmployeeId = int.Parse(User.FindFirst(CustomClaimTypes.EmployeeId)?.Value ?? AppSettings.DefaultEmployeeId);
                var userRole = User.FindFirst(CustomClaimTypes.Role)?.Value ?? UserRoles.Employee;

                if (employeeId != currentEmployeeId && userRole != UserRoles.HR && userRole != UserRoles.Admin)
                    return Forbid();

                _logger.LogInformation("Retrieving payroll history for employee {EmployeeId}", employeeId);
                var result = await _payrollService.GetEmployeePayrollHistoryAsync(employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving payroll history for employee {EmployeeId}", employeeId);
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrievingPayroll + " history" });
            }
        }

        [HttpGet("my-payroll")]
        public async Task<ActionResult<IEnumerable<PayrollRecordDto>>> GetMyPayrollHistory()
        {
            try
            {
                var employeeId = int.Parse(User.FindFirst(CustomClaimTypes.EmployeeId)?.Value ?? AppSettings.DefaultEmployeeId);
                _logger.LogInformation("Employee {EmployeeId} retrieving own payroll history", employeeId);
                
                var result = await _payrollService.GetEmployeePayrollHistoryAsync(employeeId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving own payroll history");
                return StatusCode(500, new { message = "Error retrieving payroll history" });
            }
        }

        [HttpGet("unprocessed")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<IEnumerable<PayrollRecordDto>>> GetUnprocessedPayrolls()
        {
            try
            {
                _logger.LogInformation("Retrieving unprocessed payrolls");
                var result = await _payrollService.GetUnprocessedPayrollsAsync();
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving unprocessed payrolls");
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrievingPayroll + " unprocessed" });
            }
        }

        [HttpGet("processed")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<IEnumerable<PayrollRecordDto>>> GetProcessedPayrolls([FromQuery] DateTime payPeriodStart, [FromQuery] DateTime payPeriodEnd)
        {
            try
            {
                _logger.LogInformation("Retrieving processed payrolls for {StartDate} to {EndDate}", payPeriodStart, payPeriodEnd);
                var result = await _payrollService.GetProcessedPayrollsAsync(payPeriodStart, payPeriodEnd);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving processed payrolls");
                return StatusCode(500, new { message = ErrorMessages.ErrorRetrievingPayroll + " processed" });
            }
        }

        [HttpPut("{payrollRecordId}/process")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<PayrollRecordDto>> ProcessPayroll(int payrollRecordId)
        {
            try
            {
                _logger.LogInformation("Processing payroll record {PayrollRecordId}", payrollRecordId);
                var result = await _payrollService.ProcessPayrollAsync(payrollRecordId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(ex, "Payroll record {PayrollRecordId} not found", payrollRecordId);
                return NotFound(new { message = ErrorMessages.PayrollRecordNotFound });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing payroll record {PayrollRecordId}", payrollRecordId);
                return StatusCode(500, new { message = ErrorMessages.ErrorProcessingPayroll });
            }
        }

        [HttpPost("generate/all")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<PayrollSummaryDto>> GeneratePayrollForAllEmployees([FromForm] DateTime payPeriodStart, [FromForm] DateTime payPeriodEnd, [FromForm] DateTime payDate)
        {
            try
            {
                var generateDto = new GeneratePayrollDto
                {
                    PayPeriodStart = payPeriodStart,
                    PayPeriodEnd = payPeriodEnd,
                    PayDate = payDate,
                    EmployeeIds = null // Generate for all employees
                };
                
                _logger.LogInformation("Generating payroll for ALL employees for period {StartDate} to {EndDate}", payPeriodStart, payPeriodEnd);
                var result = await _payrollService.GeneratePayrollAsync(generateDto);
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(ex, "Invalid payroll generation request for all employees");
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating payroll for all employees");
                return StatusCode(500, new { message = ErrorMessages.ErrorGeneratingPayroll });
            }
        }

        [HttpPost("generate/department/{departmentId}")]
        [Authorize(Roles = UserRoles.AdminHR)]
        public async Task<ActionResult<PayrollSummaryDto>> GeneratePayrollForDepartment(int departmentId, [FromForm] DateTime payPeriodStart, [FromForm] DateTime payPeriodEnd, [FromForm] DateTime payDate)
        {
            try
            {
                _logger.LogInformation("Generating payroll for department {DepartmentId} for period {StartDate} to {EndDate}", departmentId, payPeriodStart, payPeriodEnd);
                
                // For now, generate for all employees (department filtering can be added later)
                var generateDto = new GeneratePayrollDto
                {
                    PayPeriodStart = payPeriodStart,
                    PayPeriodEnd = payPeriodEnd,
                    PayDate = payDate,
                    EmployeeIds = null
                };
                
                var result = await _payrollService.GeneratePayrollAsync(generateDto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating payroll for department {DepartmentId}", departmentId);
                return StatusCode(500, new { message = ErrorMessages.ErrorGeneratingPayroll });
            }
        }
    }
}