using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class PerformanceReviewService : IPerformanceReviewService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly IProjectService _projectService;

        public PerformanceReviewService(IUnitOfWork unitOfWork, IMapper mapper, IProjectService projectService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _projectService = projectService;
        }

        public async Task<PerformanceReviewDto> CreateReviewAsync(CreatePerformanceReviewDto createDto)
        {
            // Validate employee and project exist
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(createDto.EmployeeId);
            if (employee == null)
                throw new KeyNotFoundException(ErrorMessages.EmployeeNotFound);

            var project = await _unitOfWork.ProjectRepository.GetByIdAsync(createDto.ProjectId);
            if (project == null)
                throw new KeyNotFoundException(ErrorMessages.ProjectNotFound);

            // Calculate overall rating and score
            var overallRating = CalculateOverallRating(createDto.TechnicalQualityRating, createDto.CollaborationRating);
            var calculatedScore = CalculateScore(createDto.TechnicalQualityRating, createDto.CollaborationRating, overallRating);

            var review = new PerformanceReview
            {
                EmployeeId = createDto.EmployeeId,
                ProjectId = createDto.ProjectId,
                ReviewDate = DateTime.Now,
                TechnicalQualityRating = createDto.TechnicalQualityRating,
                CollaborationRating = createDto.CollaborationRating,
                OverallProjectRating = overallRating,
                CalculatedScore = (decimal)calculatedScore,
                KeyDeliverablesAchieved = createDto.KeyDeliverablesAchieved,
                ProjectManagerFeedback = createDto.ProjectManagerFeedback,
                EmployeeSelfAppraisal = createDto.EmployeeSelfAppraisal
            };

            await _unitOfWork.PerformanceReviewRepository.AddAsync(review);
            await _unitOfWork.SaveAsync();

            var reviewWithIncludes = await _unitOfWork.PerformanceReviewRepository.GetByIdWithIncludesAsync(review.ReviewId);
            return MapToDto(reviewWithIncludes);
        }

        public async Task<IEnumerable<PerformanceReviewDto>> GetReviewsAsync(string userRole, int employeeId)
        {
            IEnumerable<PerformanceReview> reviews;

            switch (userRole)
            {
                case UserRoles.Admin:
                case UserRoles.HR:
                    reviews = await _unitOfWork.PerformanceReviewRepository.GetAllWithIncludesAsync();
                    break;
                case UserRoles.Manager:
                    reviews = await _unitOfWork.PerformanceReviewRepository.GetByManagerIdAsync(employeeId);
                    break;
                case UserRoles.Employee:
                    reviews = await _unitOfWork.PerformanceReviewRepository.GetByEmployeeIdAsync(employeeId);
                    break;
                default:
                    throw new UnauthorizedAccessException(ErrorMessages.InvalidRole);
            }

            return reviews.Select(MapToDto);
        }

        public async Task<PerformanceReviewDto> GetReviewByIdAsync(int reviewId, string userRole, int employeeId)
        {
            var review = await _unitOfWork.PerformanceReviewRepository.GetByIdWithIncludesAsync(reviewId);
            if (review == null)
                throw new KeyNotFoundException(ErrorMessages.PerformanceReviewNotFound);

            // Authorization check
            if (userRole == UserRoles.Manager && review.Employee.ManagerId != employeeId)
                throw new UnauthorizedAccessException(ErrorMessages.CanOnlyViewDirectReports);
            
            if (userRole == UserRoles.Employee && review.EmployeeId != employeeId)
                throw new UnauthorizedAccessException(ErrorMessages.CanOnlyViewOwnReviews);

            return MapToDto(review);
        }

        public async Task<EmployeePerformanceSummaryDto> GetEmployeePerformanceSummaryAsync(int employeeId)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
            if (employee == null)
                throw new KeyNotFoundException(ErrorMessages.EmployeeNotFound);

            var reviews = await _unitOfWork.PerformanceReviewRepository.GetByEmployeeIdAsync(employeeId);
            var projectPerformance = await _projectService.GetEmployeeProjectPerformanceAsync(employeeId);

            var reviewDtos = reviews.Select(MapToDto).ToList();
            var averageRating = reviewDtos.Any() ? reviewDtos.Average(r => r.CalculatedScore) : 0;

            var summary = _mapper.Map<EmployeePerformanceSummaryDto>(employee);
            summary.TotalReviews = reviewDtos.Count;
            summary.AverageRating = Math.Round(averageRating, 2);
            summary.OverallPerformanceLevel = GetPerformanceLevel(averageRating);
            summary.ProjectsCompleted = GetProjectsCompleted(projectPerformance);
            summary.OnTimeCompletionRate = GetOnTimeCompletionRate(projectPerformance);
            summary.Reviews = reviewDtos;
            
            return summary;
        }

        private int CalculateOverallRating(int technicalRating, int collaborationRating)
        {
            // Weighted average: Technical 60%, Collaboration 40%
            var weightedScore = (technicalRating * 0.6) + (collaborationRating * 0.4);
            return (int)Math.Round(weightedScore);
        }

        private PerformanceReviewDto MapToDto(PerformanceReview review)
        {
            var dto = _mapper.Map<PerformanceReviewDto>(review);
            dto.CalculatedScore = review.CalculatedScore.HasValue ? (double)review.CalculatedScore.Value : CalculateScore(review.TechnicalQualityRating, review.CollaborationRating, review.OverallProjectRating);
            dto.PerformanceLevel = GetPerformanceLevel(dto.CalculatedScore);
            return dto;
        }

        private double CalculateScore(int technical, int collaboration, int overall)
        {
            // Comprehensive scoring: Technical 40%, Collaboration 30%, Overall 30%
            return Math.Round((technical * 0.4) + (collaboration * 0.3) + (overall * 0.3), 2);
        }

        private string GetPerformanceLevel(double score)
        {
            return score switch
            {
                >= 4.5 => "Exceptional",
                >= 4.0 => "Exceeds Expectations",
                >= 3.5 => "Meets Expectations",
                >= 3.0 => "Below Expectations",
                _ => "Needs Improvement"
            };
        }

        private int GetProjectsCompleted(EmployeeProjectPerformanceDto projectPerformance)
        {
            return projectPerformance?.CompletedProjects ?? 0;
        }

        private double GetOnTimeCompletionRate(EmployeeProjectPerformanceDto projectPerformance)
        {
            return projectPerformance?.OnTimeCompletionRate ?? 0;
        }
    }
}