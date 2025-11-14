using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface IRealisticOnboardingService
    {
        // Phase 1: HR/Admin initiates onboarding
        Task<OnboardingResponse> InitiateOnboardingAsync(InitialOnboardingRequest request);
        
        // Phase 2: Employee completes onboarding
        Task<OnboardingResponse> CompleteOnboardingAsync(CompleteOnboardingRequest request, IFormFile? profilePicture = null);
        
        // Utility methods
        Task<bool> ValidateOnboardingTokenAsync(string token);
        Task<OnboardingResponse> ResendOnboardingEmailAsync(int employeeId);
    }
}