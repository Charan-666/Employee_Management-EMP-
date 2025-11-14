using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models.Enums;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class EmployeeService : IEmployeeService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public EmployeeService(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<IEnumerable<EmployeeDto>> GetAllEmployeesAsync(string userRole, int? managerId = null)
        {
            var employees = await _unitOfWork.EmployeeRepository.GetAllWithIncludesAsync();
            
            // If user is Manager, filter to show only direct reports
            if (userRole == UserRoles.Manager && managerId.HasValue)
            {
                employees = employees.Where(e => e.ManagerId == managerId.Value);
            }
            
            return _mapper.Map<IEnumerable<EmployeeDto>>(employees);
        }

        public async Task<EmployeeDto> GetEmployeeByIdAsync(int id)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(id);
            if (employee == null)
                throw new KeyNotFoundException(ErrorMessages.EmployeeNotFound);

            return _mapper.Map<EmployeeDto>(employee);
        }

        public async Task<EmployeeDto> UpdateEmployeeAsync(int id, UpdateEmployeeDto updateDto)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(id);
            if (employee == null)
                throw new KeyNotFoundException(ErrorMessages.EmployeeNotFound);

            // Validate department exists
            var department = await _unitOfWork.DepartmentRepository.GetByIdAsync(updateDto.DepartmentId);
            if (department == null)
                throw new ArgumentException(ErrorMessages.DepartmentNotFound);

            // Validate designation exists
            var designation = await _unitOfWork.DesignationRepository.GetByIdAsync(updateDto.DesignationId);
            if (designation == null)
                throw new ArgumentException(ErrorMessages.DesignationNotFound);

            // Validate manager if provided
            if (updateDto.ManagerId.HasValue && updateDto.ManagerId.Value > 0)
            {
                var manager = await _unitOfWork.EmployeeRepository.GetByIdAsync(updateDto.ManagerId.Value);
                if (manager == null)
                    throw new ArgumentException(ErrorMessages.ManagerNotFound);
                
                if (manager.Status != EmployeeStatus.Active)
                    throw new ArgumentException(ErrorMessages.ManagerNotActive);
            }

            // Check if email is already used by another employee
            var existingEmployee = await _unitOfWork.EmployeeRepository.GetByEmailAsync(updateDto.Email);
            if (existingEmployee != null && existingEmployee.EmployeeId != id)
                throw new ArgumentException(ErrorMessages.EmailAlreadyExists);

            _mapper.Map(updateDto, employee);
            _unitOfWork.EmployeeRepository.Update(employee);
            await _unitOfWork.SaveAsync();

            return _mapper.Map<EmployeeDto>(employee);
        }

        public async Task<EmployeeDto> UpdateEmployeeProfilePictureAsync(int id, IFormFile profilePicture)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(id);
            if (employee == null)
                throw new KeyNotFoundException(ErrorMessages.EmployeeNotFound);

            // Validate file type
            var allowedTypes = new[] { "image/jpeg", "image/jpg", "image/png", "image/gif" };
            if (!allowedTypes.Contains(profilePicture.ContentType.ToLower()))
                throw new ArgumentException(ErrorMessages.InvalidFileType);

            // Validate file size (max 5MB)
            if (profilePicture.Length > 5 * 1024 * 1024)
                throw new ArgumentException(ErrorMessages.FileSizeExceeded);

            // Convert to byte array
            using var memoryStream = new MemoryStream();
            await profilePicture.CopyToAsync(memoryStream);
            employee.ProfilePicture = memoryStream.ToArray();

            _unitOfWork.EmployeeRepository.Update(employee);
            await _unitOfWork.SaveAsync();

            return _mapper.Map<EmployeeDto>(employee);
        }

        public async Task<bool> DeleteEmployeeAsync(int id)
        {
            var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(id);
            if (employee == null)
                return false;

            // Soft delete - change status instead of actual deletion
            employee.Status = EmployeeStatus.Terminated;
            _unitOfWork.EmployeeRepository.Update(employee);
            await _unitOfWork.SaveAsync();
            
            return true;
        }
    }
}