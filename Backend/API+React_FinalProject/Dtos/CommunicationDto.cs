using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Dtos
{
    public class CreateCommunicationDto
    {
        [Required]
        public CommunicationType Type { get; set; }

        [Required]
        [MaxLength(255)]
        public string Subject { get; set; }

        [Required]
        public string Content { get; set; }

        public List<int> RecipientIds { get; set; } = new();
        public RecipientGroup? RecipientGroup { get; set; }
        public int? ProjectId { get; set; } // For ProjectTeam group
    }

    public enum RecipientGroup
    {
        All,
        HR,
        Manager,
        MyTeam,
        Managers,
        Admins,
        MyDepartment,
        MyProjects,
        ProjectTeam,
        ProjectTeamPlusManager,
        ProjectTeamPlusHR
    }

    public class CommunicationDto
    {
        public int CommunicationId { get; set; }
        public CommunicationType Type { get; set; }
        public string TypeText => Type.ToString();
        public string Subject { get; set; }
        public string Content { get; set; }
        public DateTime PostedDate { get; set; }
        public int? AuthorId { get; set; }
        public string AuthorName { get; set; }
        public bool HasAttachment { get; set; }
        public List<CommunicationRecipientDto> Recipients { get; set; } = new();
        public bool IsRead { get; set; }
        public DateTime? DateRead { get; set; }
    }

    public class CommunicationRecipientDto
    {
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public bool IsRead { get; set; }
        public DateTime? DateRead { get; set; }
    }

    public class MarkAsReadDto
    {
        [Required]
        public int CommunicationId { get; set; }
    }

    public class CommunicationDashboardDto
    {
        public List<CommunicationDto> Announcements { get; set; } = new();
        public List<CommunicationDto> Notifications { get; set; } = new();
        public List<CommunicationDto> Broadcasts { get; set; } = new();
        public List<CommunicationDto> TeamMessages { get; set; } = new();
        public List<CommunicationDto> DirectMessages { get; set; } = new();
        public List<CommunicationDto> HRRequests { get; set; } = new();
        public int UnreadCount { get; set; }
        public List<CommunicationDto> RecentCommunications { get; set; } = new();
    }

    public class ContactDto
    {
        public int EmployeeId { get; set; }
        public string Name { get; set; }
        public string DepartmentName { get; set; }
        public string DesignationTitle { get; set; }
    }

    public class ContactsResponseDto
    {
        public ContactDto Manager { get; set; }
        public List<ContactDto> TeamMembers { get; set; } = new();
        public List<ContactDto> HRTeam { get; set; } = new();
        public List<ContactDto> AllEmployees { get; set; } = new();
        public List<ContactDto> Managers { get; set; } = new();
        public List<ContactDto> Admins { get; set; } = new();
        public List<ContactDto> DepartmentMembers { get; set; } = new();
    }
}