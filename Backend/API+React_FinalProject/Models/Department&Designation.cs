using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Models
{
    public class Department
    {
        public int DepartmentId { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; }

        [MaxLength(250)]
        public string Description { get; set; }  // Optional summary of department's function

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        // Navigation Property
        public virtual ICollection<Employee> Employees { get; set; } = new List<Employee>();
    }

    public class Designation
    {
        public int DesignationId { get; set; }

        [Required]
        [MaxLength(100)]
        public string Title { get; set; }

        [StringLength(250)]
        public string Responsibilities { get; set; }  // Summary of role expectations

        public bool IsManagerial { get; set; }

        // Navigation Property
        public virtual ICollection<Employee> Employees { get; set; } = new List<Employee>();
    }
}
