using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface ICommunicationService
    {
        Task<CommunicationDto> CreateCommunicationAsync(int authorId, CreateCommunicationDto createDto, IFormFile? attachment = null);
        Task<CommunicationDto> CreateSystemNotificationAsync(int authorId, CreateCommunicationDto createDto);
        Task<IEnumerable<CommunicationDto>> GetCommunicationsAsync(string userRole, int employeeId);
        Task<CommunicationDto> GetCommunicationByIdAsync(int communicationId, int employeeId);
        Task<CommunicationDashboardDto> GetDashboardAsync(int employeeId);
        Task<bool> MarkAsReadAsync(int employeeId, int communicationId);
        Task<IEnumerable<CommunicationDto>> GetMyCommunicationsAsync(int authorId);
        Task<ContactsResponseDto> GetContactsAsync(int employeeId);
    }
}