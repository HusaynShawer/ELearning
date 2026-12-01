using ELearning.Catalog.Domain;
using ELearning.SharedKernel.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Catalog.Infrastructure;

public class SectionRepository : GenericRepository<Section>
{
    public SectionRepository(CatalogDbContext context) : base(context)
    {
    }

    public async Task<IReadOnlyList<Section>> GetByCourseIdAsync(
        Guid courseId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet
            .AsNoTracking()
            .Include(s => s.Lessons)
            .Where(s => s.CourseId == courseId)
            .OrderBy(s => s.Order)
            .ToListAsync(cancellationToken);
    }

    public async Task<Section?> GetWithLessonsAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await DbSet
            .AsNoTracking()
            .Include(s => s.Lessons)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
    }
}
