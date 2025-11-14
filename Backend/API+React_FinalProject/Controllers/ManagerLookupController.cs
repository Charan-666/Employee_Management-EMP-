using API_React_FinalProject.Constants;
using API_React_FinalProject.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API_React_FinalProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = UserRoles.AdminHR)]
    public class ManagerLookupController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;

        public ManagerLookupController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        // Get potential managers for a department
        [HttpGet("potential-managers/{departmentId}")]
        public async Task<ActionResult> GetPotentialManagers(int departmentId)
        {
            try
            {
                var department = await _unitOfWork.DepartmentRepository.GetByIdAsync(departmentId);
                if (department == null)
                    return BadRequest(new { message = "Department not found" });

                // Get employees in the same department who could be managers
                var departmentEmployees = await _unitOfWork.EmployeeRepository.GetByDepartmentAsync(departmentId);
                
                var potentialManagers = departmentEmployees
                    .Where(e => e.Status == Models.Enums.EmployeeStatus.Active)
                    .Select(e => new
                    {
                        EmployeeId = e.EmployeeId,
                        Name = $"{e.FirstName} {e.LastName}",
                        Email = e.Email,
                        CurrentManagerId = e.ManagerId,
                        IsCurrentlyManager = departmentEmployees.Any(emp => emp.ManagerId == e.EmployeeId)
                    })
                    .OrderBy(e => e.Name)
                    .ToList();

                return Ok(new
                {
                    DepartmentName = department.Name,
                    PotentialManagers = potentialManagers,
                    Suggestions = new
                    {
                        NoManager = "Select this if the new employee is a department head with no direct manager",
                        ExistingManager = "Select an existing employee if the new person will report to them"
                    }
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving potential managers", details = ex.Message });
            }
        }

        // Get all managers across company (for cross-department reporting)
        [HttpGet("all-managers")]
        public async Task<ActionResult> GetAllManagers()
        {
            try
            {
                var allEmployees = await _unitOfWork.EmployeeRepository.GetAllAsync();
                
                var managers = allEmployees
                    .Where(e => e.Status == Models.Enums.EmployeeStatus.Active)
                    .Where(e => allEmployees.Any(emp => emp.ManagerId == e.EmployeeId)) // Has people reporting to them
                    .Select(e => new
                    {
                        EmployeeId = e.EmployeeId,
                        Name = $"{e.FirstName} {e.LastName}",
                        Email = e.Email,
                        DepartmentName = e.Department?.Name ?? "Unknown",
                        DirectReports = allEmployees.Count(emp => emp.ManagerId == e.EmployeeId)
                    })
                    .OrderBy(e => e.DepartmentName)
                    .ThenBy(e => e.Name)
                    .ToList();

                return Ok(new
                {
                    ExistingManagers = managers,
                    Note = "These are employees who currently have people reporting to them"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving managers", details = ex.Message });
            }
        }

        // Get organizational hierarchy for a department
        [HttpGet("hierarchy/{departmentId}")]
        public async Task<ActionResult> GetDepartmentHierarchy(int departmentId)
        {
            try
            {
                var department = await _unitOfWork.DepartmentRepository.GetByIdAsync(departmentId);
                if (department == null)
                    return BadRequest(new { message = "Department not found" });

                var departmentEmployees = await _unitOfWork.EmployeeRepository.GetByDepartmentAsync(departmentId);
                
                // Build hierarchy
                var hierarchy = BuildHierarchy(departmentEmployees.ToList());

                return Ok(new
                {
                    DepartmentName = department.Name,
                    Hierarchy = hierarchy,
                    Instructions = new
                    {
                        DepartmentHead = "Top level employees with no manager in this department",
                        Managers = "Employees who have people reporting to them",
                        Individual = "Employees with no direct reports"
                    }
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error building hierarchy", details = ex.Message });
            }
        }

        private List<object> BuildHierarchy(List<Models.Employee> employees)
        {
            var hierarchy = new List<object>();
            
            // Find top-level employees (no manager or manager not in this department)
            var topLevel = employees.Where(e => 
                e.ManagerId == null || 
                !employees.Any(emp => emp.EmployeeId == e.ManagerId)
            ).ToList();

            foreach (var employee in topLevel)
            {
                hierarchy.Add(BuildEmployeeNode(employee, employees));
            }

            return hierarchy;
        }

        private object BuildEmployeeNode(Models.Employee employee, List<Models.Employee> allEmployees)
        {
            var directReports = allEmployees
                .Where(e => e.ManagerId == employee.EmployeeId)
                .Select(e => BuildEmployeeNode(e, allEmployees))
                .ToList();

            return new
            {
                EmployeeId = employee.EmployeeId,
                Name = $"{employee.FirstName} {employee.LastName}",
                Email = employee.Email,
                IsManager = directReports.Any(),
                DirectReports = directReports
            };
        }
    }
}