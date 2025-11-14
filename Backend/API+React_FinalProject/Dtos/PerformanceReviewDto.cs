using System.ComponentModel.DataAnnotations;

namespace API_React_FinalProject.Dtos
{
    public class CreatePerformanceReviewDto
    {
        [Required]
        public int EmployeeId { get; set; }

        [Required]
        public int ProjectId { get; set; }

        [Required]
        [Range(1, 5)]
        public int TechnicalQualityRating { get; set; }

        [Required]
        [Range(1, 5)]
        public int CollaborationRating { get; set; }

        [MaxLength(1000)]
        public string KeyDeliverablesAchieved { get; set; }

        [MaxLength(1000)]
        public string ProjectManagerFeedback { get; set; }

        [MaxLength(1000)]
        public string EmployeeSelfAppraisal { get; set; }
    }

    public class PerformanceReviewDto
    {
        public int ReviewId { get; set; }
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public int ProjectId { get; set; }
        public string ProjectName { get; set; }
        public DateTime ReviewDate { get; set; }
        public int TechnicalQualityRating { get; set; }
        public int CollaborationRating { get; set; }
        public int OverallProjectRating { get; set; }
        public string KeyDeliverablesAchieved { get; set; }
        public string ProjectManagerFeedback { get; set; }
        public string EmployeeSelfAppraisal { get; set; }
        public double CalculatedScore { get; set; }
        public string PerformanceLevel { get; set; }
    }

    public class EmployeePerformanceSummaryDto
    {
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public int TotalReviews { get; set; }
        public double AverageRating { get; set; }
        public string OverallPerformanceLevel { get; set; }
        public int ProjectsCompleted { get; set; }
        public double OnTimeCompletionRate { get; set; }
        public List<PerformanceReviewDto> Reviews { get; set; } = new();
    }
}