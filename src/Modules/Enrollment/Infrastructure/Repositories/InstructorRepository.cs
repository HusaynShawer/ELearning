using ELearning.Enrollment.Domain;
using ELearning.SharedKernel.Infrastructure;
using EnrollmentEntity = ELearning.Enrollment.Domain.Enrollment;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Enrollment.Infrastructure;

public class InstructorRepository : GenericRepository<EnrollmentEntity>
{
    public InstructorRepository(EnrollmentDbContext context) : base(context)
    {
    }

    public async Task<IEnumerable<EnrollmentEntity>> GetBindingEnrollmentsAsync(Guid courseId)
    {
        return await DbSet
            .AsNoTracking()
            .Where(e => e.CourseId == courseId && e.Status == EnrollmentStatus.Active)
            .ToListAsync();
    }

    public async Task UpdateEnrollmentStatusAsync(EnrollmentEntity enrollment)
    {
        DbSet.Update(enrollment);
        await Context.SaveChangesAsync();
    }
}
