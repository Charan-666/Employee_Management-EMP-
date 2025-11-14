using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;

namespace API_React_FinalProject.Services
{
    public class NotificationService
    {
        private readonly ICommunicationService _communicationService;
        private readonly IEmailService _emailService;
        private readonly IUnitOfWork _unitOfWork;

        public NotificationService(ICommunicationService communicationService, IEmailService emailService, IUnitOfWork unitOfWork)
        {
            _communicationService = communicationService;
            _emailService = emailService;
            _unitOfWork = unitOfWork;
        }

        public async Task SendNotificationAsync(int authorId, List<int> recipientIds, string subject, string content, string emailContent = null)
        {
            // Send in-app notification
            await _communicationService.CreateSystemNotificationAsync(authorId, new CreateCommunicationDto
            {
                Type = CommunicationType.Notification,
                Subject = subject,
                Content = content,
                RecipientIds = recipientIds
            });

            // Send email notifications
            foreach (var recipientId in recipientIds)
            {
                var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(recipientId);
                if (employee != null)
                {
                    try
                    {
                        await _emailService.SendEmailAsync(employee.Email, subject, emailContent ?? GenerateEmailBody(subject, content, employee.FirstName));
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"Failed to send email to {employee.Email}: {ex.Message}");
                    }
                }
            }
        }

        // Leave Request Notifications
        public async Task NotifyLeaveRequestSubmitted(LeaveRequest leaveRequest, Employee employee, Employee approver)
        {
            var subject = "New Leave Request Submitted";
            var content = $"{employee.FirstName} {employee.LastName} has submitted a {leaveRequest.LeaveType} leave request from {leaveRequest.StartDate:dd MMM yyyy} to {leaveRequest.EndDate:dd MMM yyyy}.";
            var emailContent = GenerateLeaveRequestEmailBody(leaveRequest, employee, "submitted");
            
            await SendNotificationAsync(employee.EmployeeId, new List<int> { approver.EmployeeId }, subject, content, emailContent);
        }

        public async Task NotifyLeaveRequestProcessed(LeaveRequest leaveRequest, Employee employee, Employee approver, string action)
        {
            var subject = $"Leave Request {action}";
            var content = $"Your {leaveRequest.LeaveType} leave request from {leaveRequest.StartDate:dd MMM yyyy} to {leaveRequest.EndDate:dd MMM yyyy} has been {action.ToLower()}.";
            var emailContent = GenerateLeaveRequestEmailBody(leaveRequest, employee, action.ToLower());
            
            await SendNotificationAsync(approver.EmployeeId, new List<int> { employee.EmployeeId }, subject, content, emailContent);
        }

        // Project Assignment Notifications
        public async Task NotifyProjectAssignment(Project project, Employee employee, Employee projectManager)
        {
            var subject = "New Project Assignment";
            var content = $"You have been assigned to project '{project.Name}'. Project Manager: {projectManager.FirstName} {projectManager.LastName}.";
            var emailContent = GenerateProjectAssignmentEmailBody(project, employee, projectManager);
            
            await SendNotificationAsync(projectManager.EmployeeId, new List<int> { employee.EmployeeId }, subject, content, emailContent);
        }

        public async Task NotifyProjectRelease(Project project, Employee employee)
        {
            var subject = "Project Assignment Completed";
            var content = $"You have been released from project '{project.Name}'. Thank you for your contribution.";
            var emailContent = GenerateProjectReleaseEmailBody(project, employee);
            
            await SendNotificationAsync(1, new List<int> { employee.EmployeeId }, subject, content, emailContent);
        }

        // Performance Review Notifications
        public async Task NotifyPerformanceReviewCreated(PerformanceReview review, Employee employee, Employee reviewer)
        {
            var subject = "Performance Review Completed";
            var content = $"Your performance review for project '{review.Project?.Name}' has been completed. Overall rating: {review.OverallProjectRating}/5.";
            var emailContent = GeneratePerformanceReviewEmailBody(review, employee);
            
            await SendNotificationAsync(reviewer.EmployeeId, new List<int> { employee.EmployeeId }, subject, content, emailContent);
        }

        // Attendance Notifications
        public async Task NotifyAttendanceMarked(Attendance attendance, Employee employee)
        {
            if (attendance.Status == AttendanceStatus.Late)
            {
                var subject = "Late Attendance Alert";
                var content = $"You were marked late today. Check-in time: {attendance.CheckInTime:HH:mm}. Please ensure punctuality.";
                var emailContent = GenerateAttendanceEmailBody(attendance, employee);
                
                await SendNotificationAsync(1, new List<int> { employee.EmployeeId }, subject, content, emailContent);
            }
        }

        private string GenerateEmailBody(string subject, string content, string employeeName)
        {
            return $@"
                <html>
                <body style='font-family: Arial, sans-serif;'>
                    <h2>{subject}</h2>
                    <p>Dear {employeeName},</p>
                    <p>{content}</p>
                    <p>Please log into the system for more details.</p>
                    <p>Best regards,<br/>EMS Team</p>
                </body>
                </html>";
        }

        private string GenerateLeaveRequestEmailBody(LeaveRequest leaveRequest, Employee employee, string action)
        {
            return $@"
                <html>
                <body style='font-family: Arial, sans-serif;'>
                    <h2>Leave Request {action.ToUpper()}</h2>
                    <p>Dear {employee.FirstName} {employee.LastName},</p>
                    <div style='background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 5px;'>
                        <h3>Leave Details:</h3>
                        <ul>
                            <li><strong>Type:</strong> {leaveRequest.LeaveType}</li>
                            <li><strong>From:</strong> {leaveRequest.StartDate:dd MMMM yyyy}</li>
                            <li><strong>To:</strong> {leaveRequest.EndDate:dd MMMM yyyy}</li>
                            <li><strong>Duration:</strong> {(leaveRequest.EndDate - leaveRequest.StartDate).Days + 1} days</li>
                            <li><strong>Status:</strong> {action.ToUpper()}</li>
                        </ul>
                    </div>
                    <p>For any queries, please contact HR.</p>
                    <p>Best regards,<br/>HR Team</p>
                </body>
                </html>";
        }

        private string GenerateProjectAssignmentEmailBody(Project project, Employee employee, Employee projectManager)
        {
            return $@"
                <html>
                <body style='font-family: Arial, sans-serif;'>
                    <h2>New Project Assignment</h2>
                    <p>Dear {employee.FirstName} {employee.LastName},</p>
                    <p>You have been assigned to a new project. Please find the details below:</p>
                    <div style='background-color: #e8f5e8; padding: 20px; margin: 20px 0; border-radius: 5px;'>
                        <h3>Project Details:</h3>
                        <ul>
                            <li><strong>Project Name:</strong> {project.Name}</li>
                            <li><strong>Start Date:</strong> {project.StartDate:dd MMMM yyyy}</li>
                            <li><strong>Project Manager:</strong> {projectManager.FirstName} {projectManager.LastName}</li>
                            <li><strong>Status:</strong> {project.Status}</li>
                        </ul>
                    </div>
                    <p>Please coordinate with your project manager for further details and task assignments.</p>
                    <p>Best regards,<br/>Project Management Team</p>
                </body>
                </html>";
        }

        private string GenerateProjectReleaseEmailBody(Project project, Employee employee)
        {
            return $@"
                <html>
                <body style='font-family: Arial, sans-serif;'>
                    <h2>Project Assignment Completed</h2>
                    <p>Dear {employee.FirstName} {employee.LastName},</p>
                    <p>Your assignment to project '{project.Name}' has been completed.</p>
                    <p>Thank you for your valuable contribution to the project's success.</p>
                    <p>Best regards,<br/>Project Management Team</p>
                </body>
                </html>";
        }

        private string GeneratePerformanceReviewEmailBody(PerformanceReview review, Employee employee)
        {
            return $@"
                <html>
                <body style='font-family: Arial, sans-serif;'>
                    <h2>Performance Review Completed</h2>
                    <p>Dear {employee.FirstName} {employee.LastName},</p>
                    <p>Your performance review has been completed. Please find the summary below:</p>
                    <div style='background-color: #f0f8ff; padding: 20px; margin: 20px 0; border-radius: 5px;'>
                        <h3>Review Summary:</h3>
                        <ul>
                            <li><strong>Review Date:</strong> {review.ReviewDate:dd MMMM yyyy}</li>
                            <li><strong>Technical Quality:</strong> {review.TechnicalQualityRating}/5</li>
                            <li><strong>Collaboration:</strong> {review.CollaborationRating}/5</li>
                            <li><strong>Overall Rating:</strong> {review.OverallProjectRating}/5</li>
                            <li><strong>Calculated Score:</strong> {review.CalculatedScore:F2}/5</li>
                        </ul>
                    </div>
                    <p>Please log into the system to view detailed feedback and comments.</p>
                    <p>Best regards,<br/>HR Team</p>
                </body>
                </html>";
        }

        private string GenerateAttendanceEmailBody(Attendance attendance, Employee employee)
        {
            return $@"
                <html>
                <body style='font-family: Arial, sans-serif;'>
                    <h2>Attendance Alert</h2>
                    <p>Dear {employee.FirstName} {employee.LastName},</p>
                    <p>This is to inform you about your attendance status for today:</p>
                    <div style='background-color: #fff3cd; padding: 20px; margin: 20px 0; border-radius: 5px;'>
                        <ul>
                            <li><strong>Date:</strong> {attendance.CheckInTime:dd MMMM yyyy}</li>
                            <li><strong>Check-in Time:</strong> {attendance.CheckInTime:HH:mm}</li>
                            <li><strong>Status:</strong> {attendance.Status}</li>
                        </ul>
                    </div>
                    <p>Please ensure punctuality to maintain good attendance records.</p>
                    <p>Best regards,<br/>HR Team</p>
                </body>
                </html>";
        }
    }
}