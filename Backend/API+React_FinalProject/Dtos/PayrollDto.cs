using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Dtos
{
    public class PayrollRecordDto
    {
        public int PayrollRecordId { get; set; }
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public DateTime PayPeriodStart { get; set; }
        public DateTime PayPeriodEnd { get; set; }
        public DateTime PayDate { get; set; }

        // Base Salary
        public decimal BaseSalary { get; set; }

        // Attendance
        public int WorkingDaysInPeriod { get; set; }
        public int ActualWorkingDays { get; set; }
        public decimal AttendancePercentage { get; set; }
        public decimal OvertimeHours { get; set; }
        public decimal OvertimePay { get; set; }

        // Leave
        public int PaidLeaveDays { get; set; }
        public int UnpaidLeaveDays { get; set; }
        public decimal LeaveDeduction { get; set; }

        // Performance & Bonuses
        public decimal PerformanceBonus { get; set; }
        public decimal? PerformanceScore { get; set; }

        // Reimbursements & Allowances
        public decimal ExpenseReimbursements { get; set; }
        public decimal HRAAllowance { get; set; }
        public decimal TransportAllowance { get; set; }
        public decimal MedicalAllowance { get; set; }

        // Deductions
        public decimal TaxDeduction { get; set; }
        public decimal PFDeduction { get; set; }
        public decimal ESIDeduction { get; set; }
        public decimal OtherDeductions { get; set; }

        // Totals
        public decimal GrossEarnings { get; set; }
        public decimal TotalDeductions { get; set; }
        public decimal NetPay { get; set; }

        public DateTime CalculatedAt { get; set; }
        public bool IsProcessed { get; set; }
        public string? Notes { get; set; }
    }

    public class GeneratePayrollDto
    {
        [Required]
        public DateTime PayPeriodStart { get; set; }

        [Required]
        public DateTime PayPeriodEnd { get; set; }

        [Required]
        public DateTime PayDate { get; set; }

        public List<int>? EmployeeIds { get; set; } // If null, generate for all employees
    }

    public class PayrollSummaryDto
    {
        public int TotalEmployees { get; set; }
        public decimal TotalGrossEarnings { get; set; }
        public decimal TotalDeductions { get; set; }
        public decimal TotalNetPay { get; set; }
        public DateTime PayPeriodStart { get; set; }
        public DateTime PayPeriodEnd { get; set; }
        public List<PayrollRecordDto> PayrollRecords { get; set; }
    }
}