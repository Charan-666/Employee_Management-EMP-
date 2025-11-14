using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface IPayrollService
    {
        Task<PayrollSummaryDto> GeneratePayrollAsync(GeneratePayrollDto generateDto);
        Task<PayrollRecordDto> GetEmployeePayrollAsync(int employeeId, DateTime payPeriodStart, DateTime payPeriodEnd);
        Task<IEnumerable<PayrollRecordDto>> GetEmployeePayrollHistoryAsync(int employeeId);
        Task<PayrollSummaryDto> GetPayrollSummaryAsync(DateTime payPeriodStart, DateTime payPeriodEnd);
        Task<PayrollRecordDto> ProcessPayrollAsync(int payrollRecordId);
        Task<IEnumerable<PayrollRecordDto>> GetUnprocessedPayrollsAsync();
        Task<IEnumerable<PayrollRecordDto>> GetProcessedPayrollsAsync(DateTime payPeriodStart, DateTime payPeriodEnd);
    }
}