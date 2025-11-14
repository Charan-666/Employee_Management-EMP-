namespace API_React_FinalProject.Constants
{
    public static class ErrorMessages
    {
        // General
        public const string InvalidEmployeeId = "Invalid employee ID";
        public const string EmployeeNotFound = "Employee not found";
        public const string DepartmentNotFound = "Department not found";
        public const string UnauthorizedAccess = "Unauthorized access";
        
        // Authentication
        public const string UserNotFound = "User with this email not found";
        public const string InvalidCredentials = "Invalid email or password. Please check your credentials and try again.";
        public const string InvalidOtp = "Invalid or expired OTP";
        public const string InvalidResetToken = "Invalid or expired reset token";
        public const string PasswordResetFailed = "Failed to reset password";
        
        // Leave Requests
        public const string LeaveRequestNotFound = "Leave request not found";
        public const string ErrorCreatingLeaveRequest = "Error creating leave request";
        public const string ErrorRetrievingLeaveRequests = "Error retrieving leave requests";
        public const string ErrorUpdatingLeaveStatus = "Error updating leave status";
        
        // Payroll
        public const string PayrollRecordNotFound = "Payroll record not found";
        public const string ErrorGeneratingPayroll = "Error generating payroll";
        public const string ErrorRetrievingPayroll = "Error retrieving payroll";
        public const string ErrorProcessingPayroll = "Error processing payroll";
        
        // Expense Claims
        public const string ClaimNotFound = "Claim not found";
        public const string DocumentNotFound = "Document not found";
        public const string ErrorCreatingClaim = "Error creating claim";
        public const string ErrorRetrievingClaims = "Error retrieving claims";
        public const string ErrorProcessingClaim = "Error processing claim approval";
        
        // Offboarding
        public const string ResignationRequestNotFound = "Resignation request not found";
        public const string OffboardingStatusNotFound = "Offboarding status not found";
        public const string ErrorSubmittingResignation = "Error submitting resignation";
        public const string ErrorProcessingResignation = "Error processing resignation request";
        public const string ErrorInitiatingOffboarding = "Error initiating offboarding";
        public const string ErrorCalculatingSettlement = "Error calculating final settlement";
        
        // Generic Operations
        public const string ErrorRetrieving = "Error retrieving";
        public const string ErrorCreating = "Error creating";
        public const string ErrorUpdating = "Error updating";
        public const string ErrorDeleting = "Error deleting";
        
        // Attendance
        public const string AlreadyCheckedOut = "Already checked out for today";
        
        // Communication
        public const string CommunicationNotFound = "Communication not found";
        public const string InsufficientPermissions = "Insufficient permissions";
        public const string InvalidRecipients = "Invalid recipients";
        
        // Department
        public const string DepartmentAlreadyExists = "Department with this name already exists";
        
        // Designation
        public const string DesignationNotFound = "Designation not found";
        public const string DesignationAlreadyExists = "Designation with this title already exists";
        
        // Employee
        public const string ManagerNotFound = "Manager not found";
        public const string ManagerNotActive = "Manager is not active";
        public const string EmailAlreadyExists = "Email is already used by another employee";
        public const string InvalidFileType = "Only image files (JPEG, PNG, GIF) are allowed";
        public const string FileSizeExceeded = "File size cannot exceed 5MB";
        
        // Roles and Permissions
        public const string InvalidRole = "Invalid role";
        public const string CanOnlyApproveDirectReports = "You can only approve requests from your direct reports";
        
        // Project Management
        public const string ProjectNotFound = "Project not found";
        public const string CanOnlyViewManagedProjects = "You can only view projects you manage";
        public const string CanOnlyViewAssignedProjects = "You can only view projects you're assigned to";
        public const string OnlyManagersCanUpdateStatus = "Only managers can update project status";
        public const string CanOnlyUpdateManagedProjects = "You can only update projects you manage";
        public const string OnlyManagersCanAssign = "Only managers can assign employees to projects";
        public const string CanOnlyAssignToManagedProjects = "You can only assign employees to projects you manage";
        public const string EmployeeAlreadyAssigned = "Employee is already assigned to this project";
        public const string OnlyManagersCanRelease = "Only managers can release employees from projects";
        public const string CanOnlyReleaseFromManagedProjects = "You can only release employees from projects you manage";
        public const string EmployeeNotAssigned = "Employee is not actively assigned to this project";
        
        // Email Configuration
        public const string EmailConfigurationIncomplete = "Email configuration incomplete. Please set Username and App Password in appsettings.json";
        
        // Expense Claims
        public const string EmployeeMustHaveManager = "Employee must have a manager to submit expense claims";
        public const string NotAuthorizedToApproveClaim = "Not authorized to approve this claim";
        public const string NotAuthorizedToViewDocument = "Not authorized to view this document";
        
        // Performance Reviews
        public const string PerformanceReviewNotFound = "Performance review not found";
        public const string CanOnlyViewDirectReports = "You can only view reviews for your direct reports";
        public const string CanOnlyViewOwnReviews = "You can only view your own reviews";
        
        // Onboarding
        public const string InvalidOnboardingToken = "Invalid or expired onboarding token";
        public const string PasswordConfirmationMismatch = "Password confirmation does not match";
        public const string OnboardingAlreadyCompleted = "Employee not found or onboarding already completed";
        public const string InvalidTokenFormat = "Invalid token format";
    }
}