namespace API_React_FinalProject.Models.Enums
{
    public enum EmployeeStatus
    {
        Active,
        Onboarding,
        Resigned,
        Terminated
    }

    // Role in User: Defines the system access level.
    public enum UserRole
    {
        Admin,
        HR,
        Manager,
        Employee
    }

    // Status in Attendance: Defines the punctuality of the employee.
    public enum AttendanceStatus
    {
        OnTime,
        Late,
        Absent,
        OnLeave
    }

    // Type of Leave requested.
    public enum LeaveType
    {
        Annual,
        Sick,
        Maternity,
        Paternity,
        Unpaid
    }

    // Status for any Request (Leave, Performance, etc.)
    public enum RequestStatus
    {
        Pending,
        ManagerApproved,
        Approved,
        Rejected,
        Cancelled
    }

    // Type of Expense Claim.
     public enum ClaimType
 {
     Medical,
     Travel,
     Education,
     Miscellaneous
 }

    // Status for Expense Claim payment process.
    public enum ClaimPaymentStatus
    {
        Pending,
        Approved,
        Paid
    }

    // Type of Communication/Message.
    public enum CommunicationType
    {
        Announcement,
        Notification,
        Broadcast,
        TeamMessage,
        DirectMessage,
        HRRequest
    }

    // Project Status
    public enum ProjectStatus
    {
        Planning,
        Active,
        OnHold,
        Completed,
        Cancelled
    }
}
