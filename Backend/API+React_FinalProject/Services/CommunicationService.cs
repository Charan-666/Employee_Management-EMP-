using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class CommunicationService : ICommunicationService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public CommunicationService(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<CommunicationDto> CreateCommunicationAsync(int authorId, CreateCommunicationDto createDto, IFormFile? attachment = null)
        {
            // Resolve recipient group to actual IDs if specified
            if (createDto.RecipientGroup.HasValue)
            {
                createDto.RecipientIds = await ResolveRecipientGroupAsync(authorId, createDto.RecipientGroup.Value, createDto.ProjectId);
            }

            // Validate employee permissions for communication type
            await ValidateEmployeePermissions(authorId, createDto.Type, createDto.RecipientIds);

            return await CreateCommunicationInternalAsync(authorId, createDto, attachment);
        }

        public async Task<CommunicationDto> CreateSystemNotificationAsync(int authorId, CreateCommunicationDto createDto)
        {
            // System notifications bypass permission checks
            return await CreateCommunicationInternalAsync(authorId, createDto, null);
        }

        private async Task<CommunicationDto> CreateCommunicationInternalAsync(int authorId, CreateCommunicationDto createDto, IFormFile? attachment)
        {
            var communication = new Communication
            {
                Type = createDto.Type,
                Subject = createDto.Subject,
                Content = createDto.Content,
                PostedDate = DateTime.Now,
                AuthorId = authorId
            };

            // Handle attachment
            if (attachment != null && attachment.Length > 0)
            {
                using var memoryStream = new MemoryStream();
                await attachment.CopyToAsync(memoryStream);
                communication.Attachment = memoryStream.ToArray();
            }

            // Initialize Recipients collection
            communication.Recipients = new List<EmployeeCommunicationRecipient>();
            
            // Add recipients to the communication
            if (createDto.RecipientIds != null && createDto.RecipientIds.Any())
            {
                foreach (var recipientId in createDto.RecipientIds)
                {
                    var recipient = new EmployeeCommunicationRecipient
                    {
                        CommunicationId = communication.CommunicationId,
                        EmployeeId = recipientId,
                        IsRead = false,
                        DateRead = null
                    };
                    communication.Recipients.Add(recipient);
                }
            }

            await _unitOfWork.CommunicationRepository.AddAsync(communication);
            await _unitOfWork.SaveAsync();

            var createdCommunication = await _unitOfWork.CommunicationRepository.GetByIdWithIncludesAsync(communication.CommunicationId);
            return MapToDto(createdCommunication, authorId);
        }

        public async Task<IEnumerable<CommunicationDto>> GetCommunicationsAsync(string userRole, int employeeId)
        {
            IEnumerable<Communication> communications;

            switch (userRole)
            {
                case UserRoles.Admin:
                case UserRoles.HR:
                    communications = await _unitOfWork.CommunicationRepository.GetAllWithIncludesAsync();
                    break;
                default:
                    communications = await _unitOfWork.CommunicationRepository.GetByRecipientIdAsync(employeeId);
                    break;
            }

            return communications.Select(c => MapToDto(c, employeeId));
        }

        public async Task<CommunicationDto> GetCommunicationByIdAsync(int communicationId, int employeeId)
        {
            var communication = await _unitOfWork.CommunicationRepository.GetByIdWithIncludesAsync(communicationId);
            if (communication == null)
                throw new KeyNotFoundException(ErrorMessages.CommunicationNotFound);

            // Check if user is recipient or author
            var isRecipient = communication.Recipients.Any(r => r.EmployeeId == employeeId);
            var isAuthor = communication.AuthorId == employeeId;

            if (!isRecipient && !isAuthor)
                throw new UnauthorizedAccessException(ErrorMessages.UnauthorizedAccess);

            return MapToDto(communication, employeeId);
        }

        public async Task<CommunicationDashboardDto> GetDashboardAsync(int employeeId)
        {
            var communications = await _unitOfWork.CommunicationRepository.GetByRecipientIdAsync(employeeId);
            var communicationDtos = communications.Select(c => MapToDto(c, employeeId)).ToList();

            var dashboard = new CommunicationDashboardDto
            {
                Announcements = communicationDtos.Where(c => c.Type == CommunicationType.Announcement).Take(5).ToList(),
                Notifications = communicationDtos.Where(c => c.Type == CommunicationType.Notification).Take(5).ToList(),
                Broadcasts = communicationDtos.Where(c => c.Type == CommunicationType.Broadcast).Take(5).ToList(),
                TeamMessages = communicationDtos.Where(c => c.Type == CommunicationType.TeamMessage).Take(5).ToList(),
                DirectMessages = communicationDtos.Where(c => c.Type == CommunicationType.DirectMessage).Take(5).ToList(),
                HRRequests = communicationDtos.Where(c => c.Type == CommunicationType.HRRequest).Take(5).ToList(),
                UnreadCount = await _unitOfWork.CommunicationRepository.GetUnreadCountAsync(employeeId),
                RecentCommunications = communicationDtos.Take(10).ToList()
            };

            return dashboard;
        }

        public async Task<bool> MarkAsReadAsync(int employeeId, int communicationId)
        {
            var communication = await _unitOfWork.CommunicationRepository.GetByIdWithIncludesAsync(communicationId);
            if (communication == null) return false;
            
            var recipient = communication.Recipients.FirstOrDefault(r => r.EmployeeId == employeeId);
            if (recipient == null) return false;
            
            recipient.IsRead = true;
            recipient.DateRead = DateTime.UtcNow;
            
            await _unitOfWork.SaveAsync();
            return true;
        }

        public async Task<IEnumerable<CommunicationDto>> GetMyCommunicationsAsync(int authorId)
        {
            var communications = await _unitOfWork.CommunicationRepository.GetByAuthorIdAsync(authorId);
            return communications.Select(c => MapToDto(c, authorId));
        }

        public async Task<ContactsResponseDto> GetContactsAsync(int employeeId)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
            if (employee == null)
                throw new KeyNotFoundException(ErrorMessages.EmployeeNotFound);

            var allEmployees = await _unitOfWork.EmployeeRepository.GetAllWithIncludesAsync();
            var allUsers = await _unitOfWork.UserRepository.GetAllAsync();
            var activeEmployees = allEmployees.Where(e => e.Status == EmployeeStatus.Active && e.EmployeeId != employeeId);

            var manager = employee.ManagerId.HasValue ? 
                activeEmployees.FirstOrDefault(e => e.EmployeeId == employee.ManagerId.Value) : null;
            
            // Get both organizational and project team members
            var orgTeamMembers = activeEmployees.Where(e => e.ManagerId == employeeId).ToList();
            var projectTeamMemberIds = await GetMyProjectTeamMembersAsync(employeeId);
            var projectTeamMembers = activeEmployees.Where(e => projectTeamMemberIds.Contains(e.EmployeeId)).ToList();
            var allTeamMembers = orgTeamMembers.Concat(projectTeamMembers).DistinctBy(e => e.EmployeeId).ToList();
            
            var hrTeam = activeEmployees.Where(e => e.Department?.Name == AppSettings.HRDepartmentName).ToList();
            var managers = activeEmployees.Where(e => allUsers.Any(u => u.EmployeeId == e.EmployeeId && u.Role == UserRole.Manager)).ToList();
            var admins = activeEmployees.Where(e => allUsers.Any(u => u.EmployeeId == e.EmployeeId && u.Role == UserRole.Admin)).ToList();
            var departmentMembers = activeEmployees.Where(e => e.DepartmentId == employee.DepartmentId).ToList();

            var contacts = new ContactsResponseDto
            {
                Manager = manager != null ? _mapper.Map<ContactDto>(manager) : null,
                TeamMembers = _mapper.Map<List<ContactDto>>(allTeamMembers),
                HRTeam = _mapper.Map<List<ContactDto>>(hrTeam),
                AllEmployees = _mapper.Map<List<ContactDto>>(activeEmployees),
                Managers = _mapper.Map<List<ContactDto>>(managers),
                Admins = _mapper.Map<List<ContactDto>>(admins),
                DepartmentMembers = _mapper.Map<List<ContactDto>>(departmentMembers)
            };

            return contacts;
        }

        private async Task<List<int>> ResolveRecipientGroupAsync(int authorId, RecipientGroup group, int? projectId = null)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(authorId);
            var allEmployees = await _unitOfWork.EmployeeRepository.GetAllWithIncludesAsync();
            var allUsers = await _unitOfWork.UserRepository.GetAllAsync();
            var activeEmployees = allEmployees.Where(e => e.Status == EmployeeStatus.Active && e.EmployeeId != authorId);

            return group switch
            {
                RecipientGroup.All => activeEmployees.Select(e => e.EmployeeId).ToList(),
                RecipientGroup.HR => activeEmployees.Where(e => allUsers.Any(u => u.EmployeeId == e.EmployeeId && u.Role == UserRole.HR)).Select(e => e.EmployeeId).ToList(),
                RecipientGroup.Manager => employee.ManagerId.HasValue ? new List<int> { employee.ManagerId.Value } : new List<int>(),
                RecipientGroup.MyTeam => activeEmployees.Where(e => e.ManagerId == authorId).Select(e => e.EmployeeId).ToList(),
                RecipientGroup.Managers => activeEmployees.Where(e => allUsers.Any(u => u.EmployeeId == e.EmployeeId && u.Role == UserRole.Manager)).Select(e => e.EmployeeId).ToList(),
                RecipientGroup.Admins => activeEmployees.Where(e => allUsers.Any(u => u.EmployeeId == e.EmployeeId && u.Role == UserRole.Admin)).Select(e => e.EmployeeId).ToList(),
                RecipientGroup.MyDepartment => activeEmployees.Where(e => e.DepartmentId == employee.DepartmentId).Select(e => e.EmployeeId).ToList(),
                RecipientGroup.MyProjects => await GetMyProjectTeamMembersAsync(authorId),
                RecipientGroup.ProjectTeam => projectId.HasValue ? await GetProjectTeamMembersAsync(projectId.Value, authorId) : new List<int>(),
                RecipientGroup.ProjectTeamPlusManager => await GetProjectTeamPlusManagerAsync(projectId, authorId, employee.ManagerId),
                RecipientGroup.ProjectTeamPlusHR => await GetProjectTeamPlusHRAsync(projectId, authorId, allUsers),
                _ => new List<int>()
            };
        }

        private async Task<List<int>> GetMyProjectTeamMembersAsync(int authorId)
        {
            var allProjects = await _unitOfWork.ProjectRepository.GetAllWithIncludesAsync();
            var myProjects = allProjects.Where(p => p.TeamMembers.Any(tm => tm.EmployeeId == authorId && tm.ReleaseDate == null));
            var teamMemberIds = new List<int>();
            
            foreach (var project in myProjects)
            {
                var projectTeamIds = project.TeamMembers
                    .Where(tm => tm.ReleaseDate == null && tm.EmployeeId != authorId)
                    .Select(tm => tm.EmployeeId)
                    .ToList();
                teamMemberIds.AddRange(projectTeamIds);
            }
            
            return teamMemberIds.Distinct().ToList();
        }

        private async Task<List<int>> GetProjectTeamMembersAsync(int projectId, int authorId)
        {
            var project = await _unitOfWork.ProjectRepository.GetByIdWithIncludesAsync(projectId);
            if (project == null) return new List<int>();
            
            return project.TeamMembers
                .Where(tm => tm.ReleaseDate == null && tm.EmployeeId != authorId)
                .Select(tm => tm.EmployeeId)
                .ToList();
        }

        private async Task<List<int>> GetProjectTeamPlusManagerAsync(int? projectId, int authorId, int? managerId)
        {
            var recipients = new List<int>();
            
            if (projectId.HasValue)
            {
                recipients.AddRange(await GetProjectTeamMembersAsync(projectId.Value, authorId));
            }
            
            if (managerId.HasValue && !recipients.Contains(managerId.Value))
            {
                recipients.Add(managerId.Value);
            }
            
            return recipients;
        }

        private async Task<List<int>> GetProjectTeamPlusHRAsync(int? projectId, int authorId, IEnumerable<User> allUsers)
        {
            var recipients = new List<int>();
            
            if (projectId.HasValue)
            {
                recipients.AddRange(await GetProjectTeamMembersAsync(projectId.Value, authorId));
            }
            
            var hrIds = allUsers.Where(u => u.Role == UserRole.HR).Select(u => u.EmployeeId).ToList();
            recipients.AddRange(hrIds.Where(id => !recipients.Contains(id)));
            
            return recipients;
        }

        private async Task ValidateEmployeePermissions(int authorId, CommunicationType type, List<int> recipientIds)
        {
            var author = await _unitOfWork.EmployeeRepository.GetByIdAsync(authorId);
            if (author == null)
                throw new KeyNotFoundException(ErrorMessages.EmployeeNotFound);

            // Employees can only send certain types of communications
            var allowedTypes = new[] { CommunicationType.TeamMessage, CommunicationType.DirectMessage, CommunicationType.HRRequest };
            
            if (!allowedTypes.Contains(type))
            {
                // Check if user has manager+ role for other types
                var user = (await _unitOfWork.UserRepository.GetAllAsync()).FirstOrDefault(u => u.EmployeeId == authorId);
                var isManagerOrAbove = user?.Role == UserRole.Manager || user?.Role == UserRole.HR || user?.Role == UserRole.Admin;
                
                if (!isManagerOrAbove)
                    throw new UnauthorizedAccessException(ErrorMessages.InsufficientPermissions);
            }

            // Validate recipients based on communication type
            if (type == CommunicationType.TeamMessage && recipientIds != null && recipientIds.Any())
            {
                // Can message organizational team members, project team members, or manager
                var validRecipients = new List<int>();
                
                // Add manager
                if (author.ManagerId.HasValue) validRecipients.Add(author.ManagerId.Value);
                
                // Add organizational team members (direct reports)
                var teamMembers = await _unitOfWork.EmployeeRepository.GetAllAsync();
                validRecipients.AddRange(teamMembers.Where(e => e.ManagerId == authorId).Select(e => e.EmployeeId));
                
                // Add project team members
                var projectTeamMembers = await GetMyProjectTeamMembersAsync(authorId);
                validRecipients.AddRange(projectTeamMembers);
                
                if (recipientIds.Any(id => !validRecipients.Contains(id)))
                    throw new UnauthorizedAccessException(ErrorMessages.InvalidRecipients);
            }
        }

        private CommunicationDto MapToDto(Communication communication, int currentEmployeeId)
        {
            var dto = _mapper.Map<CommunicationDto>(communication);
            
            // Manually map recipients to ensure they are populated
            dto.Recipients = communication.Recipients?.Select(r => new CommunicationRecipientDto
            {
                EmployeeId = r.EmployeeId,
                EmployeeName = r.Employee != null ? $"{r.Employee.FirstName} {r.Employee.LastName}" : "Unknown",
                IsRead = r.IsRead,
                DateRead = r.DateRead
            }).ToList() ?? new List<CommunicationRecipientDto>();
            
            // Set read status for current employee
            var recipient = communication.Recipients?.FirstOrDefault(r => r.EmployeeId == currentEmployeeId);
            if (recipient != null)
            {
                dto.IsRead = recipient.IsRead;
                dto.DateRead = recipient.DateRead;
            }

            dto.HasAttachment = communication.Attachment != null && communication.Attachment.Length > 0;
            
            return dto;
        }
    }
}