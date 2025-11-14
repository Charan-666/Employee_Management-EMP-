using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class DesignationService : IDesignationService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public DesignationService(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<IEnumerable<DesignationDto>> GetAllDesignationsAsync()
        {
            var designations = await _unitOfWork.DesignationRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<DesignationDto>>(designations);
        }

        public async Task<DesignationDto> GetDesignationByIdAsync(int id)
        {
            var designation = await _unitOfWork.DesignationRepository.GetByIdAsync(id);
            if (designation == null)
                throw new KeyNotFoundException(ErrorMessages.DesignationNotFound);

            return _mapper.Map<DesignationDto>(designation);
        }

        public async Task<DesignationDto> CreateDesignationAsync(CreateDesignationDto createDto)
        {
            if (await _unitOfWork.DesignationRepository.DesignationExistsAsync(createDto.Title))
                throw new InvalidOperationException(ErrorMessages.DesignationAlreadyExists);

            var designation = _mapper.Map<Designation>(createDto);

            await _unitOfWork.DesignationRepository.AddAsync(designation);
            await _unitOfWork.SaveAsync();

            return _mapper.Map<DesignationDto>(designation);
        }

        public async Task<DesignationDto> UpdateDesignationAsync(int id, UpdateDesignationDto updateDto)
        {
            var designation = await _unitOfWork.DesignationRepository.GetByIdAsync(id);
            if (designation == null)
                throw new KeyNotFoundException(ErrorMessages.DesignationNotFound);

            if (await _unitOfWork.DesignationRepository.DesignationExistsAsync(updateDto.Title, id))
                throw new InvalidOperationException(ErrorMessages.DesignationAlreadyExists);

            _mapper.Map(updateDto, designation);
            _unitOfWork.DesignationRepository.Update(designation);
            await _unitOfWork.SaveAsync();

            return _mapper.Map<DesignationDto>(designation);
        }

        public async Task<bool> DeleteDesignationAsync(int id)
        {
            var designation = await _unitOfWork.DesignationRepository.GetByIdAsync(id);
            if (designation == null)
                return false;

            _unitOfWork.DesignationRepository.Delete(designation);
            await _unitOfWork.SaveAsync();
            return true;
        }
    }
}