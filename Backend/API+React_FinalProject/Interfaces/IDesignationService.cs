using API_React_FinalProject.Dtos;

namespace API_React_FinalProject.Interfaces
{
    public interface IDesignationService
    {
        Task<IEnumerable<DesignationDto>> GetAllDesignationsAsync();
        Task<DesignationDto> GetDesignationByIdAsync(int id);
        Task<DesignationDto> CreateDesignationAsync(CreateDesignationDto createDto);
        Task<DesignationDto> UpdateDesignationAsync(int id, UpdateDesignationDto updateDto);
        Task<bool> DeleteDesignationAsync(int id);
    }
}