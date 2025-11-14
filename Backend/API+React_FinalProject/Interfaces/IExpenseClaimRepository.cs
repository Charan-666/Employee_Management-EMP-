using API_React_FinalProject.Models;

namespace API_React_FinalProject.Interfaces
{
    public interface IExpenseClaimRepository : IGenericRepository<ExpenseClaim>
    {
        Task<IEnumerable<ExpenseClaim>> GetClaimsByEmployeeIdAsync(int employeeId);
        Task<IEnumerable<ExpenseClaim>> GetClaimsByApproverIdAsync(int approverId);
        Task<IEnumerable<ExpenseClaim>> GetPendingClaimsForHRAsync();
        Task<byte[]> GetClaimDocumentAsync(int expenseClaimId);
    }
}