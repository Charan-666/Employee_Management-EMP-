using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface IPayrollRepository : IGenericRepository<PayrollRecord>
    {
        Task<IEnumerable<PayrollRecord>> GetPayrollByEmployeeIdAsync(int employeeId);
        Task<IEnumerable<PayrollRecord>> GetPayrollByPeriodAsync(DateTime startDate, DateTime endDate);
        Task<PayrollRecord?> GetPayrollByEmployeeAndPeriodAsync(int employeeId, DateTime startDate, DateTime endDate);
        Task<IEnumerable<PayrollRecord>> GetUnprocessedPayrollsAsync();
    }
}