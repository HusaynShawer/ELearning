using ELearning.Catalog.Domain;
using ELearning.SharedKernel.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Catalog.Infrastructure;

public class CourseRepository : GenericRepository<Course>
{
    public CourseRepository(CatalogDbContext context) : base(context)
    {
    }

    public async Task<Course?> GetCourseByIdAsync(
        Guid courseId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet
            .AsNoTracking()
            .AsSplitQuery()
            .Include(c => c.Sections.OrderBy(s => s.Order))
                .ThenInclude(s => s.Lessons.OrderBy(l => l.Order))
            .FirstOrDefaultAsync(c => c.Id == courseId, cancellationToken);
    }

    public async Task<IReadOnlyList<Course>> GetCoursesByInstructorAsync(
        Guid instructorId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet
            .AsNoTracking()
            .Where(c => c.InstructorId == instructorId)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Course>> GetCoursesByCategoryAsync(
        Guid categoryId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet
            .AsNoTracking()
            .Where(c => c.CategoryId == categoryId)
            .ToListAsync(cancellationToken);
    }

    public Task<bool> AnyByCategoryAsync(
        Guid categoryId,
        CancellationToken cancellationToken = default)
    {
        return DbSet.AnyAsync(c => c.CategoryId == categoryId, cancellationToken);
    }
}
