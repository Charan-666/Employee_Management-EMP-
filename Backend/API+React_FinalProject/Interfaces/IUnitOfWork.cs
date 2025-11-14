using API_React_FinalProject.Models;
using Microsoft.EntityFrameworkCore.Storage;

namespace API_React_FinalProject.Interfaces
{
    public interface IUnitOfWork : IDisposable
    {
        IUserRepository UserRepository { get; }
        IDepartmentRepository DepartmentRepository { get; }
        IDesignationRepository DesignationRepository { get; }
        IEmployeeRepository EmployeeRepository { get; }
        IAttendanceRepository AttendanceRepository { get; }
        ILeaveRequestRepository LeaveRequestRepository { get; }
        IProjectRepository ProjectRepository { get; }
        IPerformanceReviewRepository PerformanceReviewRepository { get; }
        ICommunicationRepository CommunicationRepository { get; }
        IExpenseClaimRepository ExpenseClaimRepository { get; }
        IPayrollRepository PayrollRepository { get; }
        IResignationRequestRepository ResignationRequestRepository { get; }
        IGenericRepository<PasswordResetToken> PasswordResetTokens { get; }
        Task<int> SaveAsync();
        Task SaveChangesAsync();
        Task<IDbContextTransaction> BeginTransactionAsync();
    }
}