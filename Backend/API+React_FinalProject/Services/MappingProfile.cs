using AutoMapper;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Models;

namespace API_React_FinalProject.Services
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // User mappings
            CreateMap<User, LoginResponseDto>()
                .ForMember(dest => dest.Token, opt => opt.Ignore())
                .ForMember(dest => dest.Role, opt => opt.MapFrom(src => src.Role.ToString()))
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"));

            // Department mappings
            CreateMap<Department, DepartmentDto>();
            CreateMap<CreateDepartmentDto, Department>();
            CreateMap<UpdateDepartmentDto, Department>();

            // Designation mappings
            CreateMap<Designation, DesignationDto>();
            CreateMap<CreateDesignationDto, Designation>();
            CreateMap<UpdateDesignationDto, Designation>();

            // Employee mappings
            CreateMap<Employee, EmployeeDto>()
                .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()))
                .ForMember(dest => dest.ManagerName, opt => opt.MapFrom(src => src.Manager != null ? $"{src.Manager.FirstName} {src.Manager.LastName}" : null))
                .ForMember(dest => dest.DepartmentName, opt => opt.MapFrom(src => src.Department.Name))
                .ForMember(dest => dest.DesignationTitle, opt => opt.MapFrom(src => src.Designation.Title))
                .ForMember(dest => dest.ProfilePictureBase64, opt => opt.MapFrom(src => src.ProfilePicture != null ? Convert.ToBase64String(src.ProfilePicture) : null));

            CreateMap<UpdateEmployeeDto, Employee>()
                .ForMember(dest => dest.EmployeeId, opt => opt.Ignore())
                .ForMember(dest => dest.Status, opt => opt.Ignore())
                .ForMember(dest => dest.ProfilePicture, opt => opt.Ignore())
                .ForMember(dest => dest.Manager, opt => opt.Ignore())
                .ForMember(dest => dest.Department, opt => opt.Ignore())
                .ForMember(dest => dest.Designation, opt => opt.Ignore())
                .ForMember(dest => dest.UserAccount, opt => opt.Ignore())
                .ForMember(dest => dest.ReceivedCommunications, opt => opt.Ignore());

            // Attendance mappings
            CreateMap<Attendance, AttendanceDto>()
                .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status));

            // Leave Request mappings
            CreateMap<LeaveRequest, LeaveRequestDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"))
                .ForMember(dest => dest.ApproverName, opt => opt.MapFrom(src => src.Approver != null ? $"{src.Approver.FirstName} {src.Approver.LastName}" : null));

            // Project mappings
            CreateMap<Project, ProjectDto>()
                .ForMember(dest => dest.ProjectManagerName, opt => opt.MapFrom(src => src.ProjectManager != null ? $"{src.ProjectManager.FirstName} {src.ProjectManager.LastName}" : "Not Assigned"))
                .ForMember(dest => dest.TeamMembers, opt => opt.MapFrom(src => src.TeamMembers));
            
            CreateMap<EmployeeProject, ProjectTeamMemberDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"));

            // Performance Review mappings
            CreateMap<PerformanceReview, PerformanceReviewDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"))
                .ForMember(dest => dest.ProjectName, opt => opt.MapFrom(src => src.Project.Name));

            // Employee Performance Summary mapping
            CreateMap<Employee, EmployeePerformanceSummaryDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.FirstName} {src.LastName}"))
                .ForMember(dest => dest.TotalReviews, opt => opt.Ignore())
                .ForMember(dest => dest.AverageRating, opt => opt.Ignore())
                .ForMember(dest => dest.OverallPerformanceLevel, opt => opt.Ignore())
                .ForMember(dest => dest.ProjectsCompleted, opt => opt.Ignore())
                .ForMember(dest => dest.OnTimeCompletionRate, opt => opt.Ignore())
                .ForMember(dest => dest.Reviews, opt => opt.Ignore());

            // Communication mappings
            CreateMap<Communication, CommunicationDto>()
                .ForMember(dest => dest.AuthorName, opt => opt.MapFrom(src => src.Author != null ? $"{src.Author.FirstName} {src.Author.LastName}" : null))
                .ForMember(dest => dest.Recipients, opt => opt.MapFrom(src => src.Recipients));
            
            CreateMap<EmployeeCommunicationRecipient, CommunicationRecipientDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"));

            // Contact mappings
            CreateMap<Employee, ContactDto>()
                .ForMember(dest => dest.Name, opt => opt.MapFrom(src => $"{src.FirstName} {src.LastName}"))
                .ForMember(dest => dest.DepartmentName, opt => opt.MapFrom(src => src.Department.Name))
                .ForMember(dest => dest.DesignationTitle, opt => opt.MapFrom(src => src.Designation.Title));

            // Expense Claim mappings
            CreateMap<ExpenseClaim, ExpenseClaimDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"))
                .ForMember(dest => dest.ApproverName, opt => opt.MapFrom(src => src.Approver != null ? $"{src.Approver.FirstName} {src.Approver.LastName}" : null));

            CreateMap<ExpenseClaim, MedicalClaimResponseDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"))
                .ForMember(dest => dest.ApproverName, opt => opt.MapFrom(src => src.Approver != null ? $"{src.Approver.FirstName} {src.Approver.LastName}" : null));

            CreateMap<ExpenseClaim, TravelClaimResponseDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"))
                .ForMember(dest => dest.ApproverName, opt => opt.MapFrom(src => src.Approver != null ? $"{src.Approver.FirstName} {src.Approver.LastName}" : null));

            CreateMap<ExpenseClaim, EducationClaimResponseDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"))
                .ForMember(dest => dest.ApproverName, opt => opt.MapFrom(src => src.Approver != null ? $"{src.Approver.FirstName} {src.Approver.LastName}" : null));

            CreateMap<ExpenseClaim, MiscellaneousClaimResponseDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"))
                .ForMember(dest => dest.ApproverName, opt => opt.MapFrom(src => src.Approver != null ? $"{src.Approver.FirstName} {src.Approver.LastName}" : null));

            // Payroll mappings
            CreateMap<PayrollRecord, PayrollRecordDto>()
                .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => $"{src.Employee.FirstName} {src.Employee.LastName}"));

            // User mappings for GetAllUsers
            CreateMap<User, UserDto>()
                .ForMember(dest => dest.Role, opt => opt.MapFrom(src => src.Role.ToString()));
        }
    }
}