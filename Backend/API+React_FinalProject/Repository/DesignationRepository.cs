using API_React_FinalProject.Data;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using Microsoft.EntityFrameworkCore;

namespace API_React_FinalProject.Repository
{
    public class DesignationRepository : GenericRepository<Designation>, IDesignationRepository
    {
        public DesignationRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<bool> DesignationExistsAsync(string title)
        {
            return await _dbSet.AnyAsync(d => d.Title.ToLower() == title.ToLower());
        }

        public async Task<bool> DesignationExistsAsync(string title, int excludeId)
        {
            return await _dbSet.AnyAsync(d => d.Title.ToLower() == title.ToLower() && d.DesignationId != excludeId);
        }
    }
}