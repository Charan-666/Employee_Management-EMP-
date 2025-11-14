using API_React_FinalProject.Data;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace API_React_FinalProject.Repository
{
    public class ExpenseClaimRepository : GenericRepository<ExpenseClaim>, IExpenseClaimRepository
    {
        public ExpenseClaimRepository(ApplicationDbContext context) : base(context) { }

        public async Task<IEnumerable<ExpenseClaim>> GetClaimsByEmployeeIdAsync(int employeeId)
        {
            return await _context.ExpenseClaims
                .Include(ec => ec.Employee)
                .Include(ec => ec.Approver)
                .Where(ec => ec.EmployeeId == employeeId)
                .OrderByDescending(ec => ec.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<ExpenseClaim>> GetClaimsByApproverIdAsync(int approverId)
        {
            return await _context.ExpenseClaims
                .Include(ec => ec.Employee)
                .Include(ec => ec.Approver)
                .Where(ec => ec.ApproverId == approverId && ec.Status == RequestStatus.Pending)
                .OrderByDescending(ec => ec.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<ExpenseClaim>> GetPendingClaimsForHRAsync()
        {
            return await _context.ExpenseClaims
                .Include(ec => ec.Employee)
                .Include(ec => ec.Approver)
                .Where(ec => ec.Status == RequestStatus.Approved && ec.PaymentStatus == ClaimPaymentStatus.Pending)
                .OrderByDescending(ec => ec.CreatedAt)
                .ToListAsync();
        }

        public async Task<byte[]> GetClaimDocumentAsync(int expenseClaimId)
        {
            var claim = await _context.ExpenseClaims
                .Where(ec => ec.ExpenseClaimId == expenseClaimId)
                .Select(ec => ec.ClaimDocument)
                .FirstOrDefaultAsync();
            return claim;
        }
    }
}