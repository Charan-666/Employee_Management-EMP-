using API_React_FinalProject.Dtos;
using API_React_FinalProject.Models.Enums;

namespace API_React_FinalProject.Interfaces
{
    public interface IExpenseClaimService
    {
        Task<MedicalClaimResponseDto> CreateMedicalClaimAsync(CreateMedicalClaimDto createDto, int employeeId);
        Task<TravelClaimResponseDto> CreateTravelClaimAsync(CreateTravelClaimDto createDto, int employeeId);
        Task<EducationClaimResponseDto> CreateEducationClaimAsync(CreateEducationClaimDto createDto, int employeeId);
        Task<MiscellaneousClaimResponseDto> CreateMiscellaneousClaimAsync(CreateMiscellaneousClaimDto createDto, int employeeId);
        Task<IEnumerable<object>> GetEmployeeClaimsAsync(int employeeId);
        Task<IEnumerable<object>> GetPendingClaimsForManagerAsync(int managerId);
        Task<IEnumerable<object>> GetPendingClaimsForHRAsync();
        Task<object> ApproveOrRejectClaimAsync(int expenseClaimId, ApproveExpenseClaimDto approveDto, int approverId);
        Task<object> UpdatePaymentStatusAsync(int expenseClaimId, UpdatePaymentStatusDto updateDto);
        Task<byte[]> GetClaimDocumentAsync(int expenseClaimId, int requesterId);
    }
}