using ELearning.Catalog.Domain;
using ELearning.SharedKernel.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Catalog.Infrastructure;

public class LessonRepository : GenericRepository<Lesson>
{
    public LessonRepository(CatalogDbContext context) : base(context)
    {
    }

    public async Task<IReadOnlyList<Lesson>> GetBySectionIdAsync(
        Guid sectionId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet
            .AsNoTracking()
            .Where(l => l.SectionId == sectionId)
            .OrderBy(l => l.Order)
            .ToListAsync(cancellationToken);
    }

    public async Task<Guid> GetCourseIdByLessonId(Guid lessonId)
    {
        return await DbSet.AsNoTracking().Where(l =>l.Id == lessonId).Select(l =>l.Section.CourseId).FirstOrDefaultAsync();
    }
}
