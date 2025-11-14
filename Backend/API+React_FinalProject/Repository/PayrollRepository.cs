using API_React_FinalProject.Data;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using Microsoft.EntityFrameworkCore;

namespace API_React_FinalProject.Repository
{
    public class PayrollRepository : GenericRepository<PayrollRecord>, IPayrollRepository
    {
        public PayrollRepository(ApplicationDbContext context) : base(context) { }

        public async Task<IEnumerable<PayrollRecord>> GetPayrollByEmployeeIdAsync(int employeeId)
        {
            return await _context.PayrollRecords
                .Include(p => p.Employee)
                .Where(p => p.EmployeeId == employeeId)
                .OrderByDescending(p => p.PayPeriodEnd)
                .ToListAsync();
        }

        public async Task<IEnumerable<PayrollRecord>> GetPayrollByPeriodAsync(DateTime startDate, DateTime endDate)
        {
            return await _context.PayrollRecords
                .Include(p => p.Employee)
                .Where(p => p.PayPeriodStart >= startDate && p.PayPeriodEnd <= endDate)
                .OrderBy(p => p.Employee.FirstName)
                .ToListAsync();
        }

        public async Task<PayrollRecord?> GetPayrollByEmployeeAndPeriodAsync(int employeeId, DateTime startDate, DateTime endDate)
        {
            return await _context.PayrollRecords
                .Include(p => p.Employee)
                .FirstOrDefaultAsync(p => p.EmployeeId == employeeId && 
                                        p.PayPeriodStart == startDate && 
                                        p.PayPeriodEnd == endDate);
        }

        public async Task<IEnumerable<PayrollRecord>> GetUnprocessedPayrollsAsync()
        {
            return await _context.PayrollRecords
                .Include(p => p.Employee)
                .Where(p => !p.IsProcessed)
                .OrderBy(p => p.PayDate)
                .ToListAsync();
        }
    }
}