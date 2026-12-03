using ELearning.Enrollment.Domain;
using ELearning.SharedKernel.Infrastructure;
using EnrollmentEntity = ELearning.Enrollment.Domain.Enrollment;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Enrollment.Infrastructure;

public class EnrollmentRepository : GenericRepository<EnrollmentEntity>
{
    public EnrollmentRepository(EnrollmentDbContext context) : base(context)
    {
    }

    public async Task<bool> IsEnrolledAsync(Guid studentId, Guid courseId)
    {
        return await DbSet.AnyAsync(e =>
            e.StudentId == studentId &&
            e.CourseId == courseId &&
            e.Status == EnrollmentStatus.Completed);
    }

    public async Task<IEnumerable<EnrollmentEntity>> GetAllCoursesEnrolledAsync(Guid studentId)
    {
        return await DbSet
            .AsNoTracking()
            .Where(e => e.StudentId == studentId)
            .ToListAsync();
    }

    public async Task<IEnumerable<EnrollmentEntity>> GetByCourseIdAsync(Guid courseId)
    {
        return await DbSet
            .AsNoTracking()
            .Where(e => e.CourseId == courseId)
            .ToListAsync();
    }
    public async Task<IEnumerable<EnrollmentEntity>> GetByCourseIdsAsync(IEnumerable<Guid> courseIds)
        {
            var idList = courseIds?.Distinct().ToList();
            if (idList is null || idList.Count == 0)
            {
                return Enumerable.Empty<EnrollmentEntity>();
            }

            return await DbSet
                .AsNoTracking()
                .Where(e => idList.Contains(e.CourseId))
                .ToListAsync();
        }
}
