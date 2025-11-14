using API_React_FinalProject.Data;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using Microsoft.EntityFrameworkCore;

namespace API_React_FinalProject.Repository
{
    public class ProjectRepository : GenericRepository<Project>, IProjectRepository
    {
        public ProjectRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<Project>> GetAllWithIncludesAsync()
        {
            return await _context.Projects
                .Include(p => p.ProjectManager)
                .Include(p => p.TeamMembers)
                    .ThenInclude(tm => tm.Employee)
                .ToListAsync();
        }

        public async Task<Project?> GetByIdWithIncludesAsync(int id)
        {
            return await _context.Projects
                .Include(p => p.ProjectManager)
                .Include(p => p.TeamMembers)
                    .ThenInclude(tm => tm.Employee)
                .FirstOrDefaultAsync(p => p.ProjectId == id);
        }

        public async Task<IEnumerable<Project>> GetByManagerIdAsync(int managerId)
        {
            return await _context.Projects
                .Include(p => p.ProjectManager)
                .Include(p => p.TeamMembers)
                    .ThenInclude(tm => tm.Employee)
                .Where(p => p.ProjectManagerId == managerId)
                .ToListAsync();
        }
    }
}