using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface IOffboardingService
    {
        Task<ResignationRequestDto> SubmitResignationAsync(SubmitResignationDto resignationDto, int employeeId);
        Task<ResignationRequestDto> ProcessResignationRequestAsync(int resignationRequestId, RequestStatus status, string processingNotes, int processedBy);
        Task<IEnumerable<ResignationRequestDto>> GetPendingResignationRequestsAsync();
        Task<IEnumerable<ResignationRequestDto>> GetEmployeeResignationRequestsAsync(int employeeId);
        Task<ResignationRequestDto> GetResignationRequestAsync(int resignationRequestId);
        Task<OffboardingResponseDto> InitiateOffboardingAsync(InitiateOffboardingDto offboardingDto, int initiatedBy);
        Task<FinalSettlementDto> CalculateFinalSettlementAsync(int employeeId, DateTime lastWorkingDay);
        Task<IEnumerable<OffboardingResponseDto>> GetOffboardingRequestsAsync();
        Task<OffboardingResponseDto> GetEmployeeOffboardingStatusAsync(int employeeId);
    }
}