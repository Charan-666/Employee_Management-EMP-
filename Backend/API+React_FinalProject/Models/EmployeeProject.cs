using API_React_FinalProject.Models.Enums;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace API_React_FinalProject.Models
{
   
    public class Project
    {
        [Key]
        public int ProjectId { get; set; }

        [Required]
        [MaxLength(150)]
        public string Name { get; set; }

        [MaxLength(500)]
        public string Description { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        public DateTime? EndDate { get; set; }

        [MaxLength(50)]
        public ProjectStatus Status { get; set; } 

        // Navigation property for all employees currently or previously on this project
        public virtual ICollection<EmployeeProject> TeamMembers { get; set; } = new List<EmployeeProject>();

     
        public int? ProjectManagerId { get; set; }
        public virtual Employee ProjectManager { get; set; }
    }


    public class EmployeeProject
    {
        // Composite Primary Key
        public int EmployeeId { get; set; }
        public int ProjectId { get; set; }

        public DateTime AssignmentDate { get; set; }
        public DateTime? ReleaseDate { get; set; } // Nullable if still assigned

        [MaxLength(100)]
        public string RoleOnProject { get; set; }

        // Navigation Properties
        public virtual Employee Employee { get; set; }
        public virtual Project Project { get; set; }
    }
}
