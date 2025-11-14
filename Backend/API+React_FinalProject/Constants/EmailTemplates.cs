namespace API_React_FinalProject.Constants
{
    public static class EmailTemplates
    {
        public const string PasswordResetOtpSubject = "Password Reset OTP";
        public const string ResetPasswordSubject = "Reset Your Password";
        public const string OnboardingWelcomeSubject = "Welcome to the Company - Complete Your Onboarding";
        public const string OnboardingCompleteSubject = "Onboarding Complete - Welcome to the Team!";
        
        public const string OtpEmailBody = @"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Password Reset Request</h2>
                <p>You have requested to reset your password.</p>
                <div style='background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 5px; text-align: center;'>
                    <h3>Your OTP Code:</h3>
                    <h1 style='color: #007bff; font-size: 36px; margin: 10px 0;'>{0}</h1>
                    <p style='color: #6c757d;'>This code will expire in 15 minutes</p>
                </div>
                <p>If you didn't request this, please ignore this email.</p>
            </body>
            </html>";
            
        public const string ResetLinkEmailBody = @"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Reset Your Password</h2>
                <p>Your OTP has been verified. Click the link below to reset your password:</p>
                <div style='text-align: center; margin: 30px 0;'>
                    <a href='{0}' style='background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;'>
                        Reset Password
                    </a>
                </div>
                <p>This link will expire in 15 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
            </body>
            </html>";
    }
}