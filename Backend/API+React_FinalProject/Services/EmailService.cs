using API_React_FinalProject.Constants;
using API_React_FinalProject.Interfaces;
using System.Net;
using System.Net.Mail;

namespace API_React_FinalProject.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;
        private readonly IWebHostEnvironment _environment;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger, IWebHostEnvironment environment)
        {
            _configuration = configuration;
            _logger = logger;
            _environment = environment;
        }

        public async Task SendOnboardingEmailAsync(string toEmail, string employeeName, string onboardingToken, string tempUsername, string tempPassword)
        {
            try
            {
                var frontendUrl = _configuration["App:FrontendUrl"] ?? "http://localhost:5173";
                var onboardingLink = $"{frontendUrl}/onboarding/complete?token={onboardingToken}";
                var subject = EmailTemplates.OnboardingWelcomeSubject;
                var body = $@"
                    <html>
                    <body style='font-family: Arial, sans-serif;'>
                        <h2>Welcome to Our Company, {employeeName}!</h2>
                        
                        <p>We're excited to have you join our team. To complete your onboarding process, please click the link below:</p>
                        
                        <div style='text-align: center; margin: 30px 0;'>
                            <a href='{onboardingLink}' 
                               style='background-color: #FFDE21; color: black; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;'>
                                🚀 Complete Your Onboarding
                            </a>
                        </div>
                        
                        <div style='background-color: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 5px;'>
                            <h3>Your Temporary Login Credentials:</h3>
                            <p><strong>Username:</strong> {tempUsername}</p>
                            <p><strong>Temporary Password:</strong> {tempPassword}</p>
                            <p><small><strong>Important:</strong> These are for backup only. Use the onboarding link above first. After completing onboarding, login with your email and new password.</small></p>
                        </div>
                        
                        <div style='background-color: #e7f3ff; padding: 20px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #007bff;'>
                            <h3>🔑 Your Onboarding Token:</h3>
                            <p style='font-family: monospace; font-size: 14px; background: white; padding: 10px; border-radius: 3px; word-break: break-all;'>
                                <strong>{onboardingToken}</strong>
                            </p>
                            <p><small>This token is automatically included in the link above</small></p>
                        </div>
                        
                        <p><strong>What You'll Do:</strong></p>
                        <ol>
                            <li>Click the onboarding link above</li>
                            <li>Set your permanent password</li>
                            <li>Upload your profile picture (optional)</li>
                            <li>Complete your profile setup</li>
                        </ol>
                        
                        <div style='background-color: #fff3cd; padding: 15px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #ffc107;'>
                            <p><strong>⚠️ Important:</strong></p>
                            <ul>
                                <li>This onboarding link will expire in 7 days</li>
                                <li>Keep your temporary credentials secure</li>
                                <li>If the link doesn't work, copy and paste it into your browser</li>
                                <li>Contact HR if you need assistance: hr@company.com</li>
                            </ul>
                        </div>
                        
                        <div style='background-color: #f8f9fa; padding: 15px; margin: 20px 0; border-radius: 5px; border: 1px solid #dee2e6;'>
                            <p><strong>Manual Link (if button doesn't work):</strong></p>
                            <p style='font-family: monospace; font-size: 12px; word-break: break-all; background: white; padding: 10px; border-radius: 3px;'>
                                {onboardingLink}
                            </p>
                        </div>
                        
                        <p>We look forward to having you on our team!</p>
                        
                        <p>Best regards,<br>HR Team</p>
                    </body>
                    </html>";

                await SendEmailAsync(toEmail, subject, body);
                _logger.LogInformation($"Onboarding email sent successfully to {toEmail}");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Failed to send onboarding email to {toEmail}");
                throw;
            }
        }

        public async Task SendWelcomeEmailAsync(string toEmail, string employeeName)
        {
            try
            {
                var subject = EmailTemplates.OnboardingCompleteSubject;
                
                var body = $@"
                    <html>
                    <body style='font-family: Arial, sans-serif;'>
                        <h2>Welcome to the Team, {employeeName}!</h2>
                        
                        <p>Congratulations! You have successfully completed your onboarding process.</p>
                        
                        <p>Your account is now active and you can access all company systems with your credentials.</p>
                        
                        <div style='background-color: #d4edda; padding: 20px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #28a745;'>
                            <h3>What's Next?</h3>
                            <ul>
                                <li>Check your email for system access instructions</li>
                                <li>Attend your scheduled orientation session</li>
                                <li>Meet with your manager for role-specific training</li>
                                <li>Complete any remaining compliance training</li>
                            </ul>
                        </div>
                        
                        <p>We're excited to have you as part of our team and look forward to working with you!</p>
                        
                        <p>Best regards,<br>HR Team</p>
                    </body>
                    </html>";

                await SendEmailAsync(toEmail, subject, body);
                _logger.LogInformation($"Welcome email sent successfully to {toEmail}");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Failed to send welcome email to {toEmail}");
                throw;
            }
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            var smtpHost = _configuration[AppSettings.EmailSmtpHost];
            var smtpPort = int.Parse(_configuration[AppSettings.EmailSmtpPort] ?? AppSettings.DefaultSmtpPort);
            var smtpUsername = _configuration[AppSettings.EmailUsername];
            var smtpPassword = _configuration[AppSettings.EmailPassword];
            var fromEmail = _configuration[AppSettings.EmailFromEmail];
            var fromName = _configuration[AppSettings.EmailFromName];

            // Debug logging
            var enableRealEmails = _configuration.GetValue<bool>(AppSettings.EmailEnableRealEmails);
            _logger.LogInformation($"EnableRealEmails setting: {enableRealEmails}");
            _logger.LogInformation($"Password length: {smtpPassword?.Length ?? 0} characters");
            
            if (!enableRealEmails)
            {
                _logger.LogInformation($@"
                    ==================== EMAIL SIMULATION MODE ====================
                    To: {toEmail}
                    Subject: {subject}
                    
                    TO ENABLE REAL EMAILS:
                    1. Set 'EnableRealEmails': true in appsettings.json
                    2. Get Gmail App Password from Google Account Security
                    3. Update 'Password' with your 16-character app password
                    
                    Body: {body}
                    ============================================================
                ");
                return;
            }
            
            // Validate email configuration
            if (string.IsNullOrEmpty(smtpUsername) || string.IsNullOrEmpty(smtpPassword) || smtpPassword == AppSettings.DefaultAppPassword)
            {
                _logger.LogError(ErrorMessages.EmailConfigurationIncomplete);
                throw new InvalidOperationException(ErrorMessages.EmailConfigurationIncomplete);
            }

            using var client = new SmtpClient(smtpHost, smtpPort);
            client.EnableSsl = true;
            client.Credentials = new NetworkCredential(smtpUsername, smtpPassword);

            var message = new MailMessage
            {
                From = new MailAddress(fromEmail!, fromName),
                Subject = subject,
                Body = body,
                IsBodyHtml = true
            };

            message.To.Add(toEmail);

            await client.SendMailAsync(message);
            _logger.LogInformation($"✅ Real email sent successfully to {toEmail}");
        }
    }
}