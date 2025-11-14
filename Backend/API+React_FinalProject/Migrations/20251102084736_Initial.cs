using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace API_React_FinalProject.Migrations
{
    /// <inheritdoc />
    public partial class Initial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Departments",
                columns: table => new
                {
                    DepartmentId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    CreatedDate = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Departments", x => x.DepartmentId);
                });

            migrationBuilder.CreateTable(
                name: "Designations",
                columns: table => new
                {
                    DesignationId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Title = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Responsibilities = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    IsManagerial = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Designations", x => x.DesignationId);
                });

            migrationBuilder.CreateTable(
                name: "LearningCourses",
                columns: table => new
                {
                    CourseId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Title = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CourseMaterial = table.Column<byte[]>(type: "varbinary(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LearningCourses", x => x.CourseId);
                });

            migrationBuilder.CreateTable(
                name: "Employees",
                columns: table => new
                {
                    EmployeeId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FirstName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    LastName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    ProfilePicture = table.Column<byte[]>(type: "varbinary(max)", nullable: true),
                    DateOfJoining = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ManagerId = table.Column<int>(type: "int", nullable: true),
                    DepartmentId = table.Column<int>(type: "int", nullable: false),
                    DesignationId = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Employees", x => x.EmployeeId);
                    table.ForeignKey(
                        name: "FK_Employees_Departments_DepartmentId",
                        column: x => x.DepartmentId,
                        principalTable: "Departments",
                        principalColumn: "DepartmentId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Employees_Designations_DesignationId",
                        column: x => x.DesignationId,
                        principalTable: "Designations",
                        principalColumn: "DesignationId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Employees_Employees_ManagerId",
                        column: x => x.ManagerId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "AttendanceRecords",
                columns: table => new
                {
                    AttendanceId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmployeeId = table.Column<int>(type: "int", nullable: false),
                    CheckInTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CheckOutTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Overtime = table.Column<TimeSpan>(type: "time", nullable: true),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AttendanceRecords", x => x.AttendanceId);
                    table.ForeignKey(
                        name: "FK_AttendanceRecords_Employees_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Communications",
                columns: table => new
                {
                    CommunicationId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Type = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Subject = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    Content = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PostedDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Attachment = table.Column<byte[]>(type: "varbinary(max)", nullable: true),
                    AuthorId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Communications", x => x.CommunicationId);
                    table.ForeignKey(
                        name: "FK_Communications_Employees_AuthorId",
                        column: x => x.AuthorId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId");
                });

            migrationBuilder.CreateTable(
                name: "EmployeeCourses",
                columns: table => new
                {
                    EmployeeId = table.Column<int>(type: "int", nullable: false),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    EnrollmentDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CompletionDate = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EmployeeCourses", x => new { x.EmployeeId, x.CourseId });
                    table.ForeignKey(
                        name: "FK_EmployeeCourses_Employees_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_EmployeeCourses_LearningCourses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "LearningCourses",
                        principalColumn: "CourseId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ExpenseClaims",
                columns: table => new
                {
                    ExpenseClaimId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmployeeId = table.Column<int>(type: "int", nullable: false),
                    ClaimType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    DateOfExpense = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ClaimDocument = table.Column<byte[]>(type: "varbinary(max)", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    PaymentStatus = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ApproverId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ExpenseClaims", x => x.ExpenseClaimId);
                    table.ForeignKey(
                        name: "FK_ExpenseClaims_Employees_ApproverId",
                        column: x => x.ApproverId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId");
                    table.ForeignKey(
                        name: "FK_ExpenseClaims_Employees_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "LeaveRequests",
                columns: table => new
                {
                    LeaveRequestId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmployeeId = table.Column<int>(type: "int", nullable: false),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EndDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    LeaveType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    ApproverId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LeaveRequests", x => x.LeaveRequestId);
                    table.ForeignKey(
                        name: "FK_LeaveRequests_Employees_ApproverId",
                        column: x => x.ApproverId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId");
                    table.ForeignKey(
                        name: "FK_LeaveRequests_Employees_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PayrollRecords",
                columns: table => new
                {
                    PayrollRecordId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmployeeId = table.Column<int>(type: "int", nullable: false),
                    PayDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    BaseSalary = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    TotalEarnings = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    TotalDeductions = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    NetPay = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PayrollRecords", x => x.PayrollRecordId);
                    table.ForeignKey(
                        name: "FK_PayrollRecords_Employees_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PerformanceReviews",
                columns: table => new
                {
                    ReviewId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmployeeId = table.Column<int>(type: "int", nullable: false),
                    ReviewDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    GoalDescription = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    Rating = table.Column<int>(type: "int", nullable: false),
                    ManagerFeedback = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    EmployeeSelfAppraisal = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    SkillsTrained = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PerformanceReviews", x => x.ReviewId);
                    table.ForeignKey(
                        name: "FK_PerformanceReviews_Employees_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    UserId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Username = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Role = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    EmployeeId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.UserId);
                    table.ForeignKey(
                        name: "FK_Users_Employees_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "CommunicationRecipients",
                columns: table => new
                {
                    EmployeeId = table.Column<int>(type: "int", nullable: false),
                    CommunicationId = table.Column<int>(type: "int", nullable: false),
                    IsRead = table.Column<bool>(type: "bit", nullable: false),
                    DateRead = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CommunicationRecipients", x => new { x.EmployeeId, x.CommunicationId });
                    table.ForeignKey(
                        name: "FK_CommunicationRecipients_Communications_CommunicationId",
                        column: x => x.CommunicationId,
                        principalTable: "Communications",
                        principalColumn: "CommunicationId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CommunicationRecipients_Employees_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "Employees",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "Departments",
                columns: new[] { "DepartmentId", "CreatedDate", "Description", "Name" },
                values: new object[,]
                {
                    { 1, new DateTime(2023, 1, 15, 0, 0, 0, 0, DateTimeKind.Unspecified), "Handles recruitment, employee relations, and compliance.", "Human Resources" },
                    { 2, new DateTime(2023, 2, 10, 0, 0, 0, 0, DateTimeKind.Unspecified), "Responsible for product development and technical innovation.", "Engineering" },
                    { 3, new DateTime(2023, 3, 5, 0, 0, 0, 0, DateTimeKind.Unspecified), "Focuses on Administration tasks.", "Administration" }
                });

            migrationBuilder.InsertData(
                table: "Designations",
                columns: new[] { "DesignationId", "IsManagerial", "Responsibilities", "Title" },
                values: new object[,]
                {
                    { 1, false, "Develops and maintains software applications.", "Software Engineer" },
                    { 2, true, "oversees system operations, user management, and ensures organizational compliance and data integrity.", "Admin" },
                    { 3, false, "Manages employee onboarding and HR operations.", "HR Executive" }
                });

            migrationBuilder.InsertData(
                table: "LearningCourses",
                columns: new[] { "CourseId", "CourseMaterial", "Description", "Title" },
                values: new object[,]
                {
                    { 1, new byte[] { 1, 2 }, "Mandatory course on company policy and compliance.", "Annual Compliance Training" },
                    { 2, new byte[] { 3, 4 }, "Deep dive into .NET Core and Web API development.", "Advanced C# Programming" }
                });

            migrationBuilder.InsertData(
                table: "Employees",
                columns: new[] { "EmployeeId", "DateOfJoining", "DepartmentId", "DesignationId", "Email", "FirstName", "LastName", "ManagerId", "ProfilePicture", "Status" },
                values: new object[] { 1, new DateTime(2020, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), 3, 2, "alice.admin@ems.com", "Alice", "Admin", null, new byte[] { 16, 17 }, "Active" });

            migrationBuilder.InsertData(
                table: "Communications",
                columns: new[] { "CommunicationId", "Attachment", "AuthorId", "Content", "PostedDate", "Subject", "Type" },
                values: new object[] { 6002, null, 1, "Please review the updated travel expense policy.", new DateTime(2025, 11, 2, 0, 0, 0, 0, DateTimeKind.Unspecified), "New Policy: Travel Expenses", "Notification" });

            migrationBuilder.InsertData(
                table: "EmployeeCourses",
                columns: new[] { "CourseId", "EmployeeId", "CompletionDate", "EnrollmentDate" },
                values: new object[] { 1, 1, new DateTime(2025, 1, 5, 0, 0, 0, 0, DateTimeKind.Unspecified), new DateTime(2025, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified) });

            migrationBuilder.InsertData(
                table: "Employees",
                columns: new[] { "EmployeeId", "DateOfJoining", "DepartmentId", "DesignationId", "Email", "FirstName", "LastName", "ManagerId", "ProfilePicture", "Status" },
                values: new object[,]
                {
                    { 2, new DateTime(2021, 5, 15, 0, 0, 0, 0, DateTimeKind.Unspecified), 1, 3, "bernard.hr@ems.com", "Bernard", "HR", 1, new byte[] { 32, 33 }, "Active" },
                    { 3, new DateTime(2023, 10, 20, 0, 0, 0, 0, DateTimeKind.Unspecified), 2, 1, "charlie.e@ems.com", "Charlie", "Engineer", 1, new byte[] { 48, 49 }, "Active" }
                });

            migrationBuilder.InsertData(
                table: "PayrollRecords",
                columns: new[] { "PayrollRecordId", "BaseSalary", "EmployeeId", "NetPay", "PayDate", "TotalDeductions", "TotalEarnings" },
                values: new object[] { 5001, 10000.00m, 1, 7500.00m, new DateTime(2025, 10, 31, 0, 0, 0, 0, DateTimeKind.Unspecified), 2500.00m, 10000.00m });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "UserId", "EmployeeId", "PasswordHash", "Role", "Username" },
                values: new object[] { 101, 1, "ABCDEF123456", "Admin", "alice.admin@ems.com" });

            migrationBuilder.InsertData(
                table: "AttendanceRecords",
                columns: new[] { "AttendanceId", "CheckInTime", "CheckOutTime", "EmployeeId", "Overtime", "Status" },
                values: new object[,]
                {
                    { 1001, new DateTime(2025, 10, 24, 9, 0, 0, 0, DateTimeKind.Unspecified), new DateTime(2025, 10, 24, 17, 30, 0, 0, DateTimeKind.Unspecified), 3, new TimeSpan(0, 0, 30, 0, 0), "OnTime" },
                    { 1002, new DateTime(2025, 10, 25, 9, 15, 0, 0, DateTimeKind.Unspecified), new DateTime(2025, 10, 25, 17, 0, 0, 0, DateTimeKind.Unspecified), 3, null, "Late" }
                });

            migrationBuilder.InsertData(
                table: "CommunicationRecipients",
                columns: new[] { "CommunicationId", "EmployeeId", "DateRead", "IsRead" },
                values: new object[] { 6002, 2, new DateTime(2025, 11, 2, 10, 0, 0, 0, DateTimeKind.Unspecified), true });

            migrationBuilder.InsertData(
                table: "Communications",
                columns: new[] { "CommunicationId", "Attachment", "AuthorId", "Content", "PostedDate", "Subject", "Type" },
                values: new object[] { 6001, new byte[] { 96, 97 }, 2, "The office will be closed on December 25th.", new DateTime(2025, 11, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Holiday Schedule Announced", "Announcement" });

            migrationBuilder.InsertData(
                table: "EmployeeCourses",
                columns: new[] { "CourseId", "EmployeeId", "CompletionDate", "EnrollmentDate" },
                values: new object[] { 2, 3, null, new DateTime(2025, 11, 1, 0, 0, 0, 0, DateTimeKind.Unspecified) });

            migrationBuilder.InsertData(
                table: "ExpenseClaims",
                columns: new[] { "ExpenseClaimId", "Amount", "ApproverId", "ClaimDocument", "ClaimType", "DateOfExpense", "EmployeeId", "PaymentStatus", "Status" },
                values: new object[,]
                {
                    { 3001, 150.75m, 1, new byte[] { 64, 65 }, "Travel", new DateTime(2025, 10, 15, 0, 0, 0, 0, DateTimeKind.Unspecified), 3, "Pending", "Pending" },
                    { 3002, 500.00m, 1, new byte[] { 80, 81 }, "Medical", new DateTime(2025, 10, 10, 0, 0, 0, 0, DateTimeKind.Unspecified), 2, "Paid", "Approved" }
                });

            migrationBuilder.InsertData(
                table: "LeaveRequests",
                columns: new[] { "LeaveRequestId", "ApproverId", "EmployeeId", "EndDate", "LeaveType", "StartDate", "Status" },
                values: new object[,]
                {
                    { 2001, 1, 3, new DateTime(2025, 12, 26, 0, 0, 0, 0, DateTimeKind.Unspecified), "Annual", new DateTime(2025, 12, 24, 0, 0, 0, 0, DateTimeKind.Unspecified), "Pending" },
                    { 2002, 1, 2, new DateTime(2025, 11, 10, 0, 0, 0, 0, DateTimeKind.Unspecified), "Sick", new DateTime(2025, 11, 10, 0, 0, 0, 0, DateTimeKind.Unspecified), "Approved" }
                });

            migrationBuilder.InsertData(
                table: "PayrollRecords",
                columns: new[] { "PayrollRecordId", "BaseSalary", "EmployeeId", "NetPay", "PayDate", "TotalDeductions", "TotalEarnings" },
                values: new object[] { 5002, 5000.00m, 3, 4050.00m, new DateTime(2025, 10, 31, 0, 0, 0, 0, DateTimeKind.Unspecified), 1000.00m, 5050.00m });

            migrationBuilder.InsertData(
                table: "PerformanceReviews",
                columns: new[] { "ReviewId", "EmployeeId", "EmployeeSelfAppraisal", "GoalDescription", "ManagerFeedback", "Rating", "ReviewDate", "SkillsTrained" },
                values: new object[,]
                {
                    { 4001, 3, "Met all major targets.", "Complete Q4 feature implementation.", "Strong technical progress.", 4, new DateTime(2025, 10, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "C#, EF Core" },
                    { 4002, 2, "Policy successfully deployed.", "Roll out new HR policy.", "Excellent leadership.", 5, new DateTime(2025, 11, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Conflict Resolution" }
                });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "UserId", "EmployeeId", "PasswordHash", "Role", "Username" },
                values: new object[,]
                {
                    { 102, 2, "ABCDEF123456", "HR", "bernard.hr@ems.com" },
                    { 103, 3, "ABCDEF123456", "Employee", "charlie.e@ems.com" }
                });

            migrationBuilder.InsertData(
                table: "CommunicationRecipients",
                columns: new[] { "CommunicationId", "EmployeeId", "DateRead", "IsRead" },
                values: new object[] { 6001, 3, null, false });

            migrationBuilder.CreateIndex(
                name: "IX_AttendanceRecords_EmployeeId",
                table: "AttendanceRecords",
                column: "EmployeeId");

            migrationBuilder.CreateIndex(
                name: "IX_CommunicationRecipients_CommunicationId",
                table: "CommunicationRecipients",
                column: "CommunicationId");

            migrationBuilder.CreateIndex(
                name: "IX_Communications_AuthorId",
                table: "Communications",
                column: "AuthorId");

            migrationBuilder.CreateIndex(
                name: "IX_EmployeeCourses_CourseId",
                table: "EmployeeCourses",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_Employees_DepartmentId",
                table: "Employees",
                column: "DepartmentId");

            migrationBuilder.CreateIndex(
                name: "IX_Employees_DesignationId",
                table: "Employees",
                column: "DesignationId");

            migrationBuilder.CreateIndex(
                name: "IX_Employees_Email",
                table: "Employees",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Employees_ManagerId",
                table: "Employees",
                column: "ManagerId");

            migrationBuilder.CreateIndex(
                name: "IX_ExpenseClaims_ApproverId",
                table: "ExpenseClaims",
                column: "ApproverId");

            migrationBuilder.CreateIndex(
                name: "IX_ExpenseClaims_EmployeeId",
                table: "ExpenseClaims",
                column: "EmployeeId");

            migrationBuilder.CreateIndex(
                name: "IX_LeaveRequests_ApproverId",
                table: "LeaveRequests",
                column: "ApproverId");

            migrationBuilder.CreateIndex(
                name: "IX_LeaveRequests_EmployeeId",
                table: "LeaveRequests",
                column: "EmployeeId");

            migrationBuilder.CreateIndex(
                name: "IX_PayrollRecords_EmployeeId",
                table: "PayrollRecords",
                column: "EmployeeId");

            migrationBuilder.CreateIndex(
                name: "IX_PerformanceReviews_EmployeeId",
                table: "PerformanceReviews",
                column: "EmployeeId");

            migrationBuilder.CreateIndex(
                name: "IX_Users_EmployeeId",
                table: "Users",
                column: "EmployeeId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_Username",
                table: "Users",
                column: "Username",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AttendanceRecords");

            migrationBuilder.DropTable(
                name: "CommunicationRecipients");

            migrationBuilder.DropTable(
                name: "EmployeeCourses");

            migrationBuilder.DropTable(
                name: "ExpenseClaims");

            migrationBuilder.DropTable(
                name: "LeaveRequests");

            migrationBuilder.DropTable(
                name: "PayrollRecords");

            migrationBuilder.DropTable(
                name: "PerformanceReviews");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Communications");

            migrationBuilder.DropTable(
                name: "LearningCourses");

            migrationBuilder.DropTable(
                name: "Employees");

            migrationBuilder.DropTable(
                name: "Departments");

            migrationBuilder.DropTable(
                name: "Designations");
        }
    }
}
