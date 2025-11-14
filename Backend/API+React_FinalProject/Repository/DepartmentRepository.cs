using API_React_FinalProject.Data;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using Microsoft.EntityFrameworkCore;

namespace API_React_FinalProject.Repository
{
    public class DepartmentRepository : GenericRepository<Department>, IDepartmentRepository
    {
        public DepartmentRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<bool> DepartmentExistsAsync(string name)
        {
            return await _dbSet.AnyAsync(d => d.Name.ToLower() == name.ToLower());
        }

        public async Task<bool> DepartmentExistsAsync(string name, int excludeId)
        {
            return await _dbSet.AnyAsync(d => d.Name.ToLower() == name.ToLower() && d.DepartmentId != excludeId);
        }
    }
}