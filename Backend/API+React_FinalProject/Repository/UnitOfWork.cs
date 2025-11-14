using API_React_FinalProject.Data;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using Microsoft.EntityFrameworkCore.Storage;

namespace API_React_FinalProject.Repository
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ApplicationDbContext _context;
        private IUserRepository _userRepository;
        private IDepartmentRepository _departmentRepository;
        private IDesignationRepository _designationRepository;
        private IEmployeeRepository _employeeRepository;
        private IAttendanceRepository _attendanceRepository;
        private ILeaveRequestRepository _leaveRequestRepository;
        private IProjectRepository _projectRepository;
        private IPerformanceReviewRepository _performanceReviewRepository;
        private ICommunicationRepository _communicationRepository;
        private IExpenseClaimRepository _expenseClaimRepository;
        private IPayrollRepository _payrollRepository;
        private IResignationRequestRepository _resignationRequestRepository;
        private IGenericRepository<PasswordResetToken> _passwordResetTokens;

        public UnitOfWork(ApplicationDbContext context)
        {
            _context = context;
        }

        public IUserRepository UserRepository => _userRepository ??= new UserRepository(_context);
        public IDepartmentRepository DepartmentRepository => _departmentRepository ??= new DepartmentRepository(_context);
        public IDesignationRepository DesignationRepository => _designationRepository ??= new DesignationRepository(_context);
        public IEmployeeRepository EmployeeRepository => _employeeRepository ??= new EmployeeRepository(_context);
        public IAttendanceRepository AttendanceRepository => _attendanceRepository ??= new AttendanceRepository(_context);
        public ILeaveRequestRepository LeaveRequestRepository => _leaveRequestRepository ??= new LeaveRequestRepository(_context);
        public IProjectRepository ProjectRepository => _projectRepository ??= new ProjectRepository(_context);
        public IPerformanceReviewRepository PerformanceReviewRepository => _performanceReviewRepository ??= new PerformanceReviewRepository(_context);
        public ICommunicationRepository CommunicationRepository => _communicationRepository ??= new CommunicationRepository(_context);
        public IExpenseClaimRepository ExpenseClaimRepository => _expenseClaimRepository ??= new ExpenseClaimRepository(_context);
        public IPayrollRepository PayrollRepository => _payrollRepository ??= new PayrollRepository(_context);
        public IResignationRequestRepository ResignationRequestRepository => _resignationRequestRepository ??= new ResignationRequestRepository(_context);
        public IGenericRepository<PasswordResetToken> PasswordResetTokens => _passwordResetTokens ??= new GenericRepository<PasswordResetToken>(_context);

        public async Task<int> SaveAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }

        public async Task<IDbContextTransaction> BeginTransactionAsync()
        {
            return await _context.Database.BeginTransactionAsync();
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}