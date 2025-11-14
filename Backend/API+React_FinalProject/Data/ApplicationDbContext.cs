namespace API_React_FinalProject.Data;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Employee> Employees { get; set; }
    public DbSet<Department> Departments { get; set; }
    public DbSet<Designation> Designations { get; set; }
    public DbSet<Attendance> AttendanceRecords { get; set; }
    public DbSet<LeaveRequest> LeaveRequests { get; set; }
    public DbSet<PayrollRecord> PayrollRecords { get; set; }
    public DbSet<ExpenseClaim> ExpenseClaims { get; set; }
    public DbSet<PerformanceReview> PerformanceReviews { get; set; }
    public DbSet<Project> Projects { get; set; }
    public DbSet<EmployeeProject> EmployeeProjects { get; set; }
    public DbSet<Communication> Communications { get; set; }
    public DbSet<ResignationRequest> ResignationRequests { get; set; }
    public DbSet<PasswordResetToken> PasswordResetTokens { get; set; }

    public DbSet<EmployeeCommunicationRecipient> CommunicationRecipients { get; set; }//join table

    private static string GenerateHashForSeeding(string password, byte[] salt)
    {
        using var pbkdf2 = new System.Security.Cryptography.Rfc2898DeriveBytes(password, salt, 10000, System.Security.Cryptography.HashAlgorithmName.SHA256);
        var hash = pbkdf2.GetBytes(32);

        var hashBytes = new byte[48];
        Array.Copy(salt, 0, hashBytes, 0, 16);
        Array.Copy(hash, 0, hashBytes, 16, 32);

        return Convert.ToBase64String(hashBytes);
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {

        var stringConverter = new EnumToStringConverter<EmployeeStatus>();

        modelBuilder.Entity<Employee>().Property(e => e.Status).HasConversion<string>();
        modelBuilder.Entity<User>().Property(u => u.Role).HasConversion<string>();
        modelBuilder.Entity<Attendance>().Property(a => a.Status).HasConversion<string>();
        modelBuilder.Entity<LeaveRequest>().Property(lr => lr.LeaveType).HasConversion<string>();
        modelBuilder.Entity<LeaveRequest>().Property(lr => lr.Status).HasConversion<string>();
        modelBuilder.Entity<ExpenseClaim>().Property(ec => ec.ClaimType).HasConversion<string>();
        modelBuilder.Entity<ExpenseClaim>().Property(ec => ec.Status).HasConversion<string>();
        modelBuilder.Entity<ExpenseClaim>().Property(ec => ec.PaymentStatus).HasConversion<string>();
        modelBuilder.Entity<Communication>().Property(c => c.Type).HasConversion<string>();
        modelBuilder.Entity<Project>().Property(ep => ep.Status).HasConversion<string>();


        // 1. Configure Composite Key for M:M Join Table (EmployeeCourse)
        modelBuilder.Entity<EmployeeProject>()
            .HasKey(ec => new { ec.EmployeeId, ec.ProjectId });

        // 2. Configure Employee Self-Referencing relationship (Manager)
        modelBuilder.Entity<Employee>()
            .HasOne(e => e.Manager)
            .WithMany() // No inverse collection needed on the manager side for simplicity
            .HasForeignKey(e => e.ManagerId)
            .IsRequired(false) // Manager can be null
            .OnDelete(DeleteBehavior.Restrict); // Important to prevent circular delete

        // 3. Configure Employee Email as Unique Index (for Security/Login)
        modelBuilder.Entity<Employee>()
            .HasIndex(e => e.Email)
            .IsUnique();

        // 4. Configure Composite Key for EmployeeCommunicationRecipient
        modelBuilder.Entity<EmployeeCommunicationRecipient>()
            .HasKey(ecr => new { ecr.EmployeeId, ecr.CommunicationId });

        // 5. Define Relationships (explicit definition, though often implicit)
        modelBuilder.Entity<EmployeeCommunicationRecipient>()
            .HasOne(ecr => ecr.Employee)
            .WithMany(e => e.ReceivedCommunications)
            .HasForeignKey(ecr => ecr.EmployeeId);

        modelBuilder.Entity<EmployeeCommunicationRecipient>()
            .HasOne(ecr => ecr.Communication)
            .WithMany(c => c.Recipients)
            .HasForeignKey(ecr => ecr.CommunicationId);

        // 6. Configure User-Employee 1-to-1 Relationship
        modelBuilder.Entity<User>()
            .HasOne(u => u.Employee)
            .WithOne(e => e.UserAccount)
            .HasForeignKey<User>(u => u.EmployeeId);

        // 7. Ensure Username is Unique (for login)
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Username)
            .IsUnique();

        // Employee - ProjectManager (Optional 1-to-Many)
        modelBuilder.Entity<Project>()
            .HasOne(p => p.ProjectManager)
            .WithMany() // No inverse collection needed on the Employee side
            .HasForeignKey(p => p.ProjectManagerId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull); // Set manager ID to null if employee is deleted



        //seeding
        modelBuilder.Entity<Department>().HasData(
            new Department
            {
                DepartmentId = 1,
                Name = "Human Resources",
                Description = "Handles recruitment, employee relations, and compliance.",
                CreatedDate = new DateTime(2023, 1, 15)
            },
            new Department
            {
                DepartmentId = 2,
                Name = "Engineering",
                Description = "Responsible for product development and technical innovation.",
                CreatedDate = new DateTime(2023, 2, 10)
            },
            new Department
            {
                DepartmentId = 3,
                Name = "Administration",
                Description = "Focuses on Administration tasks.",
                CreatedDate = new DateTime(2023, 3, 5)
            }
        );


        modelBuilder.Entity<Designation>().HasData(
    new Designation
    {
        DesignationId = 1,
        Title = "Software Engineer",
        Responsibilities = "Develops and maintains software applications.",
        IsManagerial = false
    },
    new Designation
    {
        DesignationId = 2,
        Title = "Admin",
        Responsibilities = "oversees system operations, user management, and ensures organizational compliance and data integrity.",
        IsManagerial = true
    },
    new Designation
    {
        DesignationId = 3,
        Title = "HR Executive",
        Responsibilities = "Manages employee onboarding and HR operations.",
        IsManagerial = false
    }
);

        modelBuilder.Entity<Project>().HasData(
           new Project
           {
               ProjectId = 10,
               Name = "HR System Redesign",
               StartDate = new DateTime(2025, 8, 1),
               EndDate = null,
               Status = ProjectStatus.Active,
               ProjectManagerId = 2 // Bernard is PM
           },
           new Project
           {
               ProjectId = 20,
               Name = "Mobile App MVP",
               StartDate = new DateTime(2025, 1, 15),
               EndDate = new DateTime(2025, 7, 30),
               Status = ProjectStatus.Completed,
               ProjectManagerId = 1 // Alice is PM
           }
       );

     
        modelBuilder.Entity<Employee>().HasData(
            // Admin/CEO
            new Employee
            {
                EmployeeId = 1,
                FirstName = "Alice",
                LastName = "Admin",
                Email = "alice.admin@ems.com",
                DateOfJoining = new DateTime(2020, 1, 1),
                DepartmentId = 3, // Administration
                DesignationId = 2, // Admin
                Status = EmployeeStatus.Active,
                ManagerId = null,
                ProfilePicture = new byte[] { 0x10, 0x11 },
                BaseSalary = 100000m
            },
            // HR 
            new Employee
            {
                EmployeeId = 2,
                FirstName = "Bernard",
                LastName = "HR",
                Email = "bernard.hr@ems.com",
                DateOfJoining = new DateTime(2021, 5, 15),
                DepartmentId = 1, // Human Resources
                DesignationId = 3, // HR Exceutive
                Status = EmployeeStatus.Active,
                ManagerId = 1, // Reports to Alice
                ProfilePicture = new byte[] { 0x20, 0x21 },
                BaseSalary = 60000m
            },
            // Regular Employee (Software Engineer)
            new Employee
            {
                EmployeeId = 3,
                FirstName = "Charlie",
                LastName = "Engineer",
                Email = "charlie.e@ems.com",
                DateOfJoining = new DateTime(2023, 10, 20),
                DepartmentId = 2, // Engineering
                DesignationId = 1, // Software Engineer
                Status = EmployeeStatus.Active,
                ManagerId = 1, // Reports to Alice
                ProfilePicture = new byte[] { 0x30, 0x31 },
                BaseSalary = 50000m
            }
        );


        // PBKDF2 hashed passwords using fixed salt for seeding
        var salt = new byte[] { 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0A, 0x0B, 0x0C, 0x0D, 0x0E, 0x0F, 0x10 };

        string adminHash = GenerateHashForSeeding("admin123", salt);
        string hrHash = GenerateHashForSeeding("hr123", salt);
        string empHash = GenerateHashForSeeding("emp123", salt);

        // 5. User
        modelBuilder.Entity<User>().HasData(
            new User
            {
                UserId = 101,
                EmployeeId = 1,
                Username = "alice.admin@ems.com",
                PasswordHash = adminHash, // admin123
                Role = UserRole.Admin
            },
            new User
            {
                UserId = 102,
                EmployeeId = 2,
                Username = "bernard.hr@ems.com",
                PasswordHash = hrHash, // hr123
                Role = UserRole.HR
            },
            new User
            {
                UserId = 103,
                EmployeeId = 3,
                Username = "charlie.e@ems.com",
                PasswordHash = empHash, // emp123
                Role = UserRole.Employee
            }
        );

        modelBuilder.Entity<Attendance>().HasData(
            new Attendance
            {
                AttendanceId = 1001,
                EmployeeId = 3, // Charlie
                CheckInTime = new DateTime(2025, 10, 24, 9, 0, 0),
                CheckOutTime = new DateTime(2025, 10, 24, 17, 30, 0),
                Overtime = TimeSpan.FromHours(0.5),
                Status = AttendanceStatus.OnTime
            },
            new Attendance
            {
                AttendanceId = 1002,
                EmployeeId = 3, // Charlie
                CheckInTime = new DateTime(2025, 10, 25, 9, 15, 0), // Late
                CheckOutTime = new DateTime(2025, 10, 25, 17, 0, 0),
                Status = AttendanceStatus.Late
            }
        );



        modelBuilder.Entity<LeaveRequest>().HasData(
            new LeaveRequest
            {
                LeaveRequestId = 2001,
                EmployeeId = 3, // Charlie
                StartDate = new DateTime(2025, 12, 24),
                EndDate = new DateTime(2025, 12, 26),
                LeaveType = LeaveType.Annual, // Enum value
                Status = RequestStatus.Pending, // Enum value
                ApproverId = 1 // Alice is manager/approver
            },
            new LeaveRequest
            {
                LeaveRequestId = 2002,
                EmployeeId = 2, // Bernard
                StartDate = new DateTime(2025, 11, 10),
                EndDate = new DateTime(2025, 11, 10),
                LeaveType = LeaveType.Sick, // Enum value
                Status = RequestStatus.Approved, // Enum value
                ApproverId = 1 // Alice is manager/approver
            }
        );

        // 8. ExpenseClaim
        modelBuilder.Entity<ExpenseClaim>().HasData(
            new ExpenseClaim
            {
                ExpenseClaimId = 3001,
                EmployeeId = 3, // Charlie
                ClaimType = ClaimType.Travel,
                Amount = 150.75m,
                DateOfExpense = new DateTime(2025, 10, 15),
                ClaimDocument = new byte[] { 0x40, 0x41 },
                Status = RequestStatus.Pending, // Enum value (Approval Status)
                PaymentStatus = ClaimPaymentStatus.Pending,
                ApproverId = 1,
                ManagerNotes = null, // Pending claims usually don't have manager notes yet
                CreatedAt = new DateTime(2025, 10, 16, 9, 0, 0) ,// Claim submitted the day after expense
                FromLocation = "Headquarters (NY)",
                ToLocation = "Client Site (LA)",
                TravelPurpose = "Quarterly Project Review (Project 10)",
                TransportMode = "Flight"

            },
            new ExpenseClaim
            {
                ExpenseClaimId = 3002,
                EmployeeId = 2, // Bernard
                ClaimType = ClaimType.Medical,
                Amount = 500.00m,
                DateOfExpense = new DateTime(2025, 10, 10),
                ClaimDocument = new byte[] { 0x50, 0x51 },
                Status = RequestStatus.Approved, // Enum value (Approval Status)
                PaymentStatus = ClaimPaymentStatus.Paid,
                ApproverId = 1,
                ManagerNotes = "Claim validated against insurance policy, approved for full payment on Oct 12.",
                CreatedAt = new DateTime(2025, 10, 11, 14, 30, 0),
                PatientName = "Bernard",
                HospitalName = "City General Hospital",
                TreatmentType = "Physical Therapy"
            }
        );

        // 9. PerformanceReview
        modelBuilder.Entity<PerformanceReview>().HasData(
           new PerformanceReview
           {
               ReviewId = 4001,
               EmployeeId = 3, // Charlie
               ReviewDate = new DateTime(2025, 10, 1),
               ProjectId = 20, // Reviewed based on Mobile App MVP (Completed)
               TechnicalQualityRating = 4,
               CollaborationRating = 5,
               OverallProjectRating = 4,
               KeyDeliverablesAchieved = "Successfully delivered the core API and front-end integration for user profiles.",
               ProjectManagerFeedback = "Excellent performance. Charlie's code was clean, efficient, and delivered ahead of schedule.",
               EmployeeSelfAppraisal = "I significantly improved my React skills and completed all assigned tasks for the MVP on time.",
               CalculatedScore = 4.33m // (4+5+4)/3 = 4.33
           },
           new PerformanceReview
           {
               ReviewId = 4002,
               EmployeeId = 2, // Bernard
               ReviewDate = new DateTime(2025, 11, 1),
               ProjectId = 10, // Reviewed based on HR System Redesign (Ongoing)
               TechnicalQualityRating = 5,
               CollaborationRating = 5,
               OverallProjectRating = 5,
               KeyDeliverablesAchieved = "Defined the entire new model schema and documented all new HR processes.",
               ProjectManagerFeedback = "Outstanding scoping and leadership. Bernard ensured the project scope was clear and aligned with business needs.",
               EmployeeSelfAppraisal = "Successfully transitioned from policy documentation to technical requirement definition for the team.",
               CalculatedScore = 5.00m // (5+5+5)/3 = 5.00
           }
       );

        modelBuilder.Entity<PayrollRecord>().HasData(
            new PayrollRecord
            {
                PayrollRecordId = 5001,
                EmployeeId = 1, // Alice Admin

                PayPeriodStart = new DateTime(2025, 10, 1),
                PayPeriodEnd = new DateTime(2025, 10, 31),
                PayDate = new DateTime(2025, 10, 31),

                BaseSalary = 10000.00m,

                WorkingDaysInPeriod = 21,
                ActualWorkingDays = 21,
                AttendancePercentage = 100.00m,
                OvertimeHours = 0.00m,
                OvertimePay = 0.00m,

                PaidLeaveDays = 0,
                UnpaidLeaveDays = 0,
                LeaveDeduction = 0.00m,

                // Alice is the CEO/Admin, giving herself a bonus based on strong Q3 performance
                PerformanceBonus = 2000.00m,
                PerformanceScore = 4.8m,

                // No claims for Alice in October
                ExpenseReimbursements = 0.00m,

                HRAAllowance = 1500.00m,
                TransportAllowance = 500.00m,
                MedicalAllowance = 250.00m,

                // Deductions
                TaxDeduction = 3000.00m,
                PFDeduction = 600.00m,
                ESIDeduction = 150.00m,
                OtherDeductions = 0.00m,

                // Totals Calculation:
                // Gross Earnings: Base (10000) + Bonus (2000) + HRA (1500) + Transport (500) + Medical (250) = 14250.00
                // Total Deductions: Tax (3000) + PF (600) + ESI (150) = 3750.00
                GrossEarnings = 14250.00m,
                TotalDeductions = 3750.00m,
                NetPay = 10500.00m,

                CalculatedAt = new DateTime(2025, 10, 31, 10, 0, 0),
                IsProcessed = true,
                Notes = "Standard monthly payroll run with Q3 performance bonus included."
            },
            new PayrollRecord
            {
                PayrollRecordId = 5002,
                EmployeeId = 3, // Charlie Engineer

                PayPeriodStart = new DateTime(2025, 10, 1),
                PayPeriodEnd = new DateTime(2025, 10, 31),
                PayDate = new DateTime(2025, 10, 31),

                BaseSalary = 5000.00m,

                WorkingDaysInPeriod = 21,
                ActualWorkingDays = 19, // 1 paid leave day + 1 unpaid leave day
                AttendancePercentage = 95.24m,
                OvertimeHours = 10.00m, // 10 hours of overtime
                OvertimePay = 350.00m, // Based on assumed hourly rate

                PaidLeaveDays = 1,
                UnpaidLeaveDays = 1,
                LeaveDeduction = 238.10m, // Deduction for 1 unpaid day ($5000 / 21 days = $238.10)

                PerformanceBonus = 0.00m,
                PerformanceScore = null,

                // Reimbursement for the Travel Claim (Claim 3002) which was $500.00
                ExpenseReimbursements = 500.00m,

                HRAAllowance = 750.00m,
                TransportAllowance = 200.00m,
                MedicalAllowance = 100.00m,

                // Deductions
                TaxDeduction = 800.00m,
                PFDeduction = 300.00m,
                ESIDeduction = 75.00m,
                OtherDeductions = 50.00m, // Loan repayment

                // Totals Calculation:
                // Earnings: Base (5000) + Overtime (350) + HRA (750) + Transport (200) + Medical (100) - LeaveDed (238.10) = 6161.90
                // Total Deductions (Statutory): Tax (800) + PF (300) + ESI (75) + Other (50) = 1225.00
                // Net Pay: Earnings (6161.90) - Deductions (1225.00) + Reimbursements (500.00) = 5436.90
                GrossEarnings = 6161.90m,
                TotalDeductions = 1225.00m,
                NetPay = 5436.90m,

                CalculatedAt = new DateTime(2025, 10, 31, 10, 15, 0),
                IsProcessed = true,
                Notes = "Monthly run includes 10 hours overtime and deduction for one unpaid leave day. Travel claim 3002 reimbursed."
            }
        );

        // 11. Communication
        modelBuilder.Entity<Communication>().HasData(
            new Communication
            {
                CommunicationId = 6001,
                Type = CommunicationType.Announcement,
                Subject = "Holiday Schedule Announced",
                Content = "The office will be closed on December 25th.",
                PostedDate = new DateTime(2025, 11, 1),
                AuthorId = 2, // Bernard (HR)
                Attachment = new byte[] { 0x60, 0x61 }

            },
            new Communication
            {
                CommunicationId = 6002,
                Type = CommunicationType.Notification,
                Subject = "New Policy: Travel Expenses",
                Content = "Please review the updated travel expense policy.",
                PostedDate = new DateTime(2025, 11, 2),
                AuthorId = 1, // Alice (Admin/CEO)
                Attachment = null

            }
        );

        // 12. EmployeeProject (M:M Join Table)
        modelBuilder.Entity<EmployeeProject>().HasData(
           // Charlie assigned to HR System Redesign (Ongoing)
           new EmployeeProject
           {
               EmployeeId = 3,
               ProjectId = 10,
               AssignmentDate = new DateTime(2025, 9, 1),
               RoleOnProject = "Backend Developer"
           },
           // Charlie was assigned to Mobile App MVP (Completed)
           new EmployeeProject
           {
               EmployeeId = 3,
               ProjectId = 20,
               AssignmentDate = new DateTime(2025, 2, 1),
               ReleaseDate = new DateTime(2025, 7, 30),
               RoleOnProject = "Frontend Developer"
           }
       );

        // 13. EmployeeCommunicationRecipient (M:M Join Table)
        modelBuilder.Entity<EmployeeCommunicationRecipient>().HasData(
            new EmployeeCommunicationRecipient
            {
                EmployeeId = 3,
                CommunicationId = 6001, // Charlie received Holiday Announcement
                IsRead = false
            },
            new EmployeeCommunicationRecipient
            {
                EmployeeId = 2,
                CommunicationId = 6002, // Bernard received Policy Notification
                IsRead = true,
                DateRead = new DateTime(2025, 11, 2, 10, 0, 0)
            }
        );

        // 14. ResignationRequest
        modelBuilder.Entity<ResignationRequest>().HasData(
            new ResignationRequest
            {
                ResignationRequestId = 7001,
                EmployeeId = 3, // Charlie wants to resign
                RequestedDate = new DateTime(2025, 11, 1, 14, 30, 0),
                LastWorkingDay = new DateTime(2025, 12, 1),
                Reason = "Career Growth - New Opportunity",
                Notes = "I have received an offer for a senior position at another company. I would like to serve the standard 30-day notice period.",
                Status = RequestStatus.Pending
            },
            new ResignationRequest
            {
                ResignationRequestId = 7002,
                EmployeeId = 2, // Bernard's resignation was processed
                RequestedDate = new DateTime(2025, 10, 15, 10, 0, 0),
                LastWorkingDay = new DateTime(2025, 11, 15),
                Reason = "Personal Reasons - Relocation",
                Notes = "Moving to another city due to family commitments.",
                Status = RequestStatus.Approved,
                ProcessedBy = 1, // Alice processed it
                ProcessedDate = new DateTime(2025, 10, 16, 9, 0, 0),
                ProcessingNotes = "Resignation approved. Good luck with your future endeavors. Please ensure proper handover."
            }
        );

        // 15. PasswordResetToken
        modelBuilder.Entity<PasswordResetToken>().HasData(
            new PasswordResetToken
            {
                Id = 8001,
                Email = "charlie.e@ems.com",
                OtpCode = "123456",
                ResetToken = "sample-reset-token-charlie",
                CreatedAt = new DateTime(2025, 11, 1, 10, 0, 0),
                ExpiresAt = new DateTime(2025, 11, 1, 10, 15, 0),
                IsUsed = false
            }
        );

    }
}
