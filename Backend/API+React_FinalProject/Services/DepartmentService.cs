using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class DepartmentService : IDepartmentService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public DepartmentService(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<IEnumerable<DepartmentDto>> GetAllDepartmentsAsync()
        {
            var departments = await _unitOfWork.DepartmentRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<DepartmentDto>>(departments);
        }

        public async Task<DepartmentDto> GetDepartmentByIdAsync(int id)
        {
            var department = await _unitOfWork.DepartmentRepository.GetByIdAsync(id);
            if (department == null)
                throw new KeyNotFoundException(ErrorMessages.DepartmentNotFound);

            return _mapper.Map<DepartmentDto>(department);
        }

        public async Task<DepartmentDto> CreateDepartmentAsync(CreateDepartmentDto createDto)
        {
            if (await _unitOfWork.DepartmentRepository.DepartmentExistsAsync(createDto.Name))
                throw new InvalidOperationException(ErrorMessages.DepartmentAlreadyExists);

            var department = _mapper.Map<Department>(createDto);
            department.CreatedDate = DateTime.UtcNow;

            await _unitOfWork.DepartmentRepository.AddAsync(department);
            await _unitOfWork.SaveAsync();

            return _mapper.Map<DepartmentDto>(department);
        }

        public async Task<DepartmentDto> UpdateDepartmentAsync(int id, UpdateDepartmentDto updateDto)
        {
            var department = await _unitOfWork.DepartmentRepository.GetByIdAsync(id);
            if (department == null)
                throw new KeyNotFoundException(ErrorMessages.DepartmentNotFound);

            if (await _unitOfWork.DepartmentRepository.DepartmentExistsAsync(updateDto.Name, id))
                throw new InvalidOperationException(ErrorMessages.DepartmentAlreadyExists);

            _mapper.Map(updateDto, department);
            _unitOfWork.DepartmentRepository.Update(department);
            await _unitOfWork.SaveAsync();

            return _mapper.Map<DepartmentDto>(department);
        }

        public async Task<bool> DeleteDepartmentAsync(int id)
        {
            var department = await _unitOfWork.DepartmentRepository.GetByIdAsync(id);
            if (department == null)
                return false;

            _unitOfWork.DepartmentRepository.Delete(department);
            await _unitOfWork.SaveAsync();
            return true;
        }
    }
}