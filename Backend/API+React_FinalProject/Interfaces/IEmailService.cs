namespace API_React_FinalProject.Interfaces
{
    public interface IEmailService
    {
        Task SendOnboardingEmailAsync(string toEmail, string employeeName, string onboardingToken, string tempUsername, string tempPassword);
        Task SendWelcomeEmailAsync(string toEmail, string employeeName);
        Task SendEmailAsync(string toEmail, string subject, string body);
    }
}