using API_React_FinalProject.Data;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using Microsoft.EntityFrameworkCore;

namespace API_React_FinalProject.Repository
{
    public class CommunicationRepository : GenericRepository<Communication>, ICommunicationRepository
    {
        public CommunicationRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<Communication>> GetAllWithIncludesAsync()
        {
            return await _context.Communications
                .Include(c => c.Author)
                .Include(c => c.Recipients)
                    .ThenInclude(r => r.Employee)
                .OrderByDescending(c => c.PostedDate)
                .ToListAsync();
        }

        public async Task<Communication?> GetByIdWithIncludesAsync(int id)
        {
            return await _context.Communications
                .Include(c => c.Author)
                .Include(c => c.Recipients)
                    .ThenInclude(r => r.Employee)
                .FirstOrDefaultAsync(c => c.CommunicationId == id);
        }

        public async Task<IEnumerable<Communication>> GetByRecipientIdAsync(int employeeId)
        {
            return await _context.Communications
                .Include(c => c.Author)
                .Include(c => c.Recipients)
                    .ThenInclude(r => r.Employee)
                .Where(c => c.Recipients.Any(r => r.EmployeeId == employeeId))
                .OrderByDescending(c => c.PostedDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<Communication>> GetByAuthorIdAsync(int authorId)
        {
            return await _context.Communications
                .Include(c => c.Author)
                .Include(c => c.Recipients)
                    .ThenInclude(r => r.Employee)
                .Where(c => c.AuthorId == authorId)
                .OrderByDescending(c => c.PostedDate)
                .ToListAsync();
        }

        public async Task<int> GetUnreadCountAsync(int employeeId)
        {
            return await _context.CommunicationRecipients
                .Where(cr => cr.EmployeeId == employeeId && !cr.IsRead)
                .CountAsync();
        }
    }
}