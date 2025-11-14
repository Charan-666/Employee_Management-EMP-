using API_React_FinalProject.Models;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class PerformanceReview
{
    [Key]
    public int ReviewId { get; set; }

    public int EmployeeId { get; set; }
    public virtual Employee Employee { get; set; }

    public int ProjectId { get; set; }
    public virtual Project Project { get; set; }

    [Required]
    public DateTime ReviewDate { get; set; }

    // --- PROJECT-SPECIFIC PROPERTIES ---

    [Required]
    [Range(1, 5, ErrorMessage = "Rating must be between 1 and 5.")]
    public int TechnicalQualityRating { get; set; } // Rating of code quality, architecture (1-5)

    [Required]
    [Range(1, 5, ErrorMessage = "Rating must be between 1 and 5.")]
    public int CollaborationRating { get; set; } // Rating of teamwork and communication (1-5)

    [Required]
    public int OverallProjectRating { get; set; } // Final combined score (1-5)

    [Column(TypeName = "nvarchar(max)")]
    public string KeyDeliverablesAchieved { get; set; } // Detailed list of project accomplishments

    [Column(TypeName = "nvarchar(max)")]
    public string ProjectManagerFeedback { get; set; } // Specific feedback related to project tasks and role

    [Column(TypeName = "nvarchar(max)")]
    public string EmployeeSelfAppraisal { get; set; } // Employee's self-assessment of project contribution

    // Calculated score for payroll bonus calculation
    [Column(TypeName = "decimal(3, 2)")]
    public decimal? CalculatedScore { get; set; }

}
