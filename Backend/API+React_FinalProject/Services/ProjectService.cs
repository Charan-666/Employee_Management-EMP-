using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class ProjectService : IProjectService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly NotificationService _notificationService;

        public ProjectService(IUnitOfWork unitOfWork, IMapper mapper, NotificationService notificationService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _notificationService = notificationService;
        }

        public async Task<ProjectDto> CreateProjectAsync(CreateProjectDto createDto, int creatorEmployeeId)
        {
            var project = new Project
            {
                Name = createDto.Name,
                StartDate = createDto.StartDate,
                EndDate = createDto.EndDate,
                ProjectManagerId = creatorEmployeeId,
                Status = ProjectStatus.Planning
            };

            await _unitOfWork.ProjectRepository.AddAsync(project);
            await _unitOfWork.SaveAsync();

            // Retrieve project with manager details
            var createdProject = await _unitOfWork.ProjectRepository.GetByIdWithIncludesAsync(project.ProjectId);
            return _mapper.Map<ProjectDto>(createdProject);
        }

        public async Task<ProjectDto> UpdateProjectAsync(int projectId, UpdateProjectDto updateDto)
        {
            var project = await _unitOfWork.ProjectRepository.GetByIdAsync(projectId);
            if (project == null)
                throw new KeyNotFoundException(ErrorMessages.ProjectNotFound);

            project.Name = updateDto.Name;
            project.StartDate = updateDto.StartDate;
            project.EndDate = updateDto.EndDate;
            
            if (updateDto.Status.HasValue)
                project.Status = updateDto.Status.Value;

            _unitOfWork.ProjectRepository.Update(project);
            await _unitOfWork.SaveAsync();

            var updatedProject = await _unitOfWork.ProjectRepository.GetByIdWithIncludesAsync(projectId);
            return _mapper.Map<ProjectDto>(updatedProject);
        }

        public async Task<bool> DeleteProjectAsync(int projectId)
        {
            var project = await _unitOfWork.ProjectRepository.GetByIdAsync(projectId);
            if (project == null)
                return false;

            _unitOfWork.ProjectRepository.Delete(project);
            await _unitOfWork.SaveAsync();
            return true;
        }

        public async Task<IEnumerable<ProjectDto>> GetProjectsAsync(string userRole, int employeeId)
        {
            IEnumerable<Project> projects;

            switch (userRole)
            {
                case UserRoles.Admin:
                case UserRoles.HR:
                    projects = await _unitOfWork.ProjectRepository.GetAllWithIncludesAsync();
                    break;
                case UserRoles.Manager:
                    var managerProjects = await _unitOfWork.ProjectRepository.GetByManagerIdAsync(employeeId);
                    var allProjectsForManager = await _unitOfWork.ProjectRepository.GetAllWithIncludesAsync();
                    var assignedProjects = allProjectsForManager.Where(p => p.TeamMembers.Any(tm => tm.EmployeeId == employeeId));
                    projects = managerProjects.Union(assignedProjects).Distinct();
                    break;
                case UserRoles.Employee:
                    var allProjects = await _unitOfWork.ProjectRepository.GetAllWithIncludesAsync();
                    projects = allProjects.Where(p => p.TeamMembers.Any(tm => tm.EmployeeId == employeeId));
                    break;
                default:
                    throw new UnauthorizedAccessException(ErrorMessages.InvalidRole);
            }

            return _mapper.Map<IEnumerable<ProjectDto>>(projects);
        }

        public async Task<ProjectDto> GetProjectByIdAsync(int projectId, string userRole, int employeeId)
        {
            var project = await _unitOfWork.ProjectRepository.GetByIdWithIncludesAsync(projectId);
            if (project == null)
                throw new KeyNotFoundException(ErrorMessages.ProjectNotFound);

            // Authorization check
            if (userRole == UserRoles.Manager && project.ProjectManagerId != employeeId)
                throw new UnauthorizedAccessException(ErrorMessages.CanOnlyViewManagedProjects);
            
            if (userRole == UserRoles.Employee && !project.TeamMembers.Any(tm => tm.EmployeeId == employeeId))
                throw new UnauthorizedAccessException(ErrorMessages.CanOnlyViewAssignedProjects);

            return _mapper.Map<ProjectDto>(project);
        }

        public async Task<ProjectDto> UpdateProjectStatusAsync(int projectId, UpdateProjectStatusDto updateDto, string userRole, int employeeId)
        {
            var project = await _unitOfWork.ProjectRepository.GetByIdAsync(projectId);
            if (project == null)
                throw new KeyNotFoundException(ErrorMessages.ProjectNotFound);

            // Only managers and above can update status
            if (userRole == UserRoles.Employee)
                throw new UnauthorizedAccessException(ErrorMessages.OnlyManagersCanUpdateStatus);

            if (userRole == UserRoles.Manager && project.ProjectManagerId != employeeId)
                throw new UnauthorizedAccessException(ErrorMessages.CanOnlyUpdateManagedProjects);

            project.Status = updateDto.Status;
            _unitOfWork.ProjectRepository.Update(project);
            await _unitOfWork.SaveAsync();

            var updatedProject = await _unitOfWork.ProjectRepository.GetByIdWithIncludesAsync(projectId);
            return _mapper.Map<ProjectDto>(updatedProject);
        }

        public async Task<ProjectDto> AssignEmployeeAsync(int projectId, AssignEmployeeDto assignDto, string userRole, int employeeId)
        {
            try
            {
                var project = await _unitOfWork.ProjectRepository.GetByIdWithIncludesAsync(projectId);
                if (project == null)
                    throw new KeyNotFoundException(ErrorMessages.ProjectNotFound);

                // Only managers and above can assign employees
                if (userRole == UserRoles.Employee)
                    throw new UnauthorizedAccessException(ErrorMessages.OnlyManagersCanAssign);

                if (userRole == UserRoles.Manager && project.ProjectManagerId != employeeId)
                    throw new UnauthorizedAccessException(ErrorMessages.CanOnlyAssignToManagedProjects);

                // Check if employee exists
                var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(assignDto.EmployeeId);
                if (employee == null)
                    throw new KeyNotFoundException(ErrorMessages.EmployeeNotFound);

                // Check if already assigned and active
                var existingAssignment = project.TeamMembers.FirstOrDefault(tm => 
                    tm.EmployeeId == assignDto.EmployeeId && !tm.ReleaseDate.HasValue);
                
                if (existingAssignment != null)
                    throw new ArgumentException(ErrorMessages.EmployeeAlreadyAssigned);

                // Check if employee was previously assigned (composite key constraint)
                var previousAssignment = project.TeamMembers.FirstOrDefault(tm => 
                    tm.EmployeeId == assignDto.EmployeeId);
                
                if (previousAssignment != null)
                {
                    // Reactivate previous assignment
                    previousAssignment.AssignmentDate = DateTime.Now;
                    previousAssignment.RoleOnProject = assignDto.RoleOnProject;
                    previousAssignment.ReleaseDate = null;
                }
                else
                {
                    // Create new assignment
                    var employeeProject = new EmployeeProject
                    {
                        EmployeeId = assignDto.EmployeeId,
                        ProjectId = projectId,
                        AssignmentDate = DateTime.Now,
                        RoleOnProject = assignDto.RoleOnProject,
                        ReleaseDate = null
                    };
                    project.TeamMembers.Add(employeeProject);
                }
                _unitOfWork.ProjectRepository.Update(project);
                await _unitOfWork.SaveAsync();

                // Send notification
                var projectManager = await _unitOfWork.EmployeeRepository.GetByIdAsync(project.ProjectManagerId.Value);
                await _notificationService.NotifyProjectAssignment(project, employee, projectManager);

                var updatedProject = await _unitOfWork.ProjectRepository.GetByIdWithIncludesAsync(projectId);
                return _mapper.Map<ProjectDto>(updatedProject);
            }
            catch (Exception ex)
            {
                // Log the actual error for debugging
                Console.WriteLine($"Error in AssignEmployeeAsync: {ex.Message}");
                Console.WriteLine($"Inner Exception: {ex.InnerException?.Message}");
                Console.WriteLine($"Stack Trace: {ex.StackTrace}");
                throw;
            }
        }

        public async Task<ProjectDto> ReleaseEmployeeAsync(int projectId, int employeeToReleaseId, string userRole, int currentUserId)
        {
            var project = await _unitOfWork.ProjectRepository.GetByIdWithIncludesAsync(projectId);
            if (project == null)
                throw new KeyNotFoundException(ErrorMessages.ProjectNotFound);

            // Only managers and above can release employees
            if (userRole == UserRoles.Employee)
                throw new UnauthorizedAccessException(ErrorMessages.OnlyManagersCanRelease);

            if (userRole == UserRoles.Manager && project.ProjectManagerId != currentUserId)
                throw new UnauthorizedAccessException(ErrorMessages.CanOnlyReleaseFromManagedProjects);

            // Find active assignment
            var assignment = project.TeamMembers.FirstOrDefault(tm => 
                tm.EmployeeId == employeeToReleaseId && !tm.ReleaseDate.HasValue);
            
            if (assignment == null)
                throw new KeyNotFoundException(ErrorMessages.EmployeeNotAssigned);

            assignment.ReleaseDate = DateTime.Now;
            await _unitOfWork.SaveAsync();

            // Send notification
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeToReleaseId);
            await _notificationService.NotifyProjectRelease(project, employee);

            var updatedProject = await _unitOfWork.ProjectRepository.GetByIdWithIncludesAsync(projectId);
            return _mapper.Map<ProjectDto>(updatedProject);
        }

        public async Task<IEnumerable<ProjectDto>> GetEmployeeProjectHistoryAsync(int employeeId)
        {
            var allProjects = await _unitOfWork.ProjectRepository.GetAllWithIncludesAsync();
            var employeeProjects = allProjects.Where(p => p.TeamMembers.Any(tm => tm.EmployeeId == employeeId));
            return _mapper.Map<IEnumerable<ProjectDto>>(employeeProjects);
        }

        public async Task<EmployeeProjectPerformanceDto> GetEmployeeProjectPerformanceAsync(int employeeId)
        {
            var allProjects = await _unitOfWork.ProjectRepository.GetAllWithIncludesAsync();
            var employeeProjects = allProjects.Where(p => p.TeamMembers.Any(tm => tm.EmployeeId == employeeId));
            
            var totalProjects = employeeProjects.Count();
            var completedProjects = employeeProjects.Count(p => p.Status == ProjectStatus.Completed);
            var activeProjects = employeeProjects.Count(p => p.Status == ProjectStatus.Active);
            var onTimeProjects = employeeProjects.Count(p => p.Status == ProjectStatus.Completed && p.EndDate <= DateTime.Now);
            
            return new EmployeeProjectPerformanceDto
            {
                EmployeeId = employeeId,
                TotalProjects = totalProjects,
                CompletedProjects = completedProjects,
                ActiveProjects = activeProjects,
                OnTimeCompletionRate = completedProjects > 0 ? (double)onTimeProjects / completedProjects * 100 : 0,
                ProjectHistory = _mapper.Map<IEnumerable<ProjectDto>>(employeeProjects)
            };
        }
    }
}