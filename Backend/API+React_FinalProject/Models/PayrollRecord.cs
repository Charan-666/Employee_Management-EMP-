using System.ComponentModel.DataAnnotations.Schema;

namespace API_React_FinalProject.Models
{
    public class PayrollRecord
    {
        public int PayrollRecordId { get; set; }
        public int EmployeeId { get; set; }
        public virtual Employee Employee { get; set; }

        // Pay Period
        public DateTime PayPeriodStart { get; set; }
        public DateTime PayPeriodEnd { get; set; }
        public DateTime PayDate { get; set; }

        // Base Salary
        [Column(TypeName = "decimal(18, 2)")]
        public decimal BaseSalary { get; set; }

        // Attendance-based calculations
        public int WorkingDaysInPeriod { get; set; }
        public int ActualWorkingDays { get; set; }
        public decimal AttendancePercentage { get; set; }
        [Column(TypeName = "decimal(18, 2)")]
        public decimal OvertimeHours { get; set; }
        [Column(TypeName = "decimal(18, 2)")]
        public decimal OvertimePay { get; set; }

        // Leave adjustments
        public int PaidLeaveDays { get; set; }
        public int UnpaidLeaveDays { get; set; }
        [Column(TypeName = "decimal(18, 2)")]
        public decimal LeaveDeduction { get; set; }

        // Performance-based bonuses
        [Column(TypeName = "decimal(18, 2)")]
        public decimal PerformanceBonus { get; set; }
        public decimal? PerformanceScore { get; set; }

        // Expense reimbursements
        [Column(TypeName = "decimal(18, 2)")]
        public decimal ExpenseReimbursements { get; set; }

        // Additional allowances
        [Column(TypeName = "decimal(18, 2)")]
        public decimal HRAAllowance { get; set; }
        [Column(TypeName = "decimal(18, 2)")]
        public decimal TransportAllowance { get; set; }
        [Column(TypeName = "decimal(18, 2)")]
        public decimal MedicalAllowance { get; set; }

        // Deductions
        [Column(TypeName = "decimal(18, 2)")]
        public decimal TaxDeduction { get; set; }
        [Column(TypeName = "decimal(18, 2)")]
        public decimal PFDeduction { get; set; }
        [Column(TypeName = "decimal(18, 2)")]
        public decimal ESIDeduction { get; set; }
        [Column(TypeName = "decimal(18, 2)")]
        public decimal OtherDeductions { get; set; }

        // Totals
        [Column(TypeName = "decimal(18, 2)")]
        public decimal GrossEarnings { get; set; }
        [Column(TypeName = "decimal(18, 2)")]
        public decimal TotalDeductions { get; set; }
        [Column(TypeName = "decimal(18, 2)")]
        public decimal NetPay { get; set; }

        // Calculation metadata
        public DateTime CalculatedAt { get; set; } = DateTime.UtcNow;
        public bool IsProcessed { get; set; } = false;
        public string? Notes { get; set; }
    }
}
