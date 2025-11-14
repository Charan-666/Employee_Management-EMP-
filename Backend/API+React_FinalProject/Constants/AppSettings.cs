namespace API_React_FinalProject.Constants
{
    public static class AppSettings
    {
        // URLs
        public const string FrontendBaseUrl = "http://localhost:5173";
        public const string ResetPasswordUrl = "http://localhost:5173/reset-password?token={0}";
        
        // File Types
        public const string DefaultFileType = "application/octet-stream";
        
        // Time Constants
        public const int OtpExpirationMinutes = 15;
        public const int ResetTokenExpirationMinutes = 15;
        
        // Default Values
        public const string DefaultEmployeeId = "0";
        public const int MinOtpValue = 100000;
        public const int MaxOtpValue = 999999;
        
        // JWT Configuration
        public const string JwtKey = "Jwt:Key";
        public const string JwtIssuer = "Jwt:Issuer";
        public const string JwtAudience = "Jwt:Audience";
        
        // Email Configuration
        public const string EmailSmtpHost = "Email:SmtpHost";
        public const string EmailSmtpPort = "Email:SmtpPort";
        public const string DefaultSmtpPort = "587";
        public const string EmailUsername = "Email:Username";
        public const string EmailPassword = "Email:Password";
        public const string EmailFromEmail = "Email:FromEmail";
        public const string EmailFromName = "Email:FromName";
        public const string EmailEnableRealEmails = "Email:EnableRealEmails";
        public const string DefaultAppPassword = "your-16-char-app-password";
        
        // Department Names
        public const string HRDepartmentName = "Human Resources";
    }
}