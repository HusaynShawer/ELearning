using System.Runtime.CompilerServices;
using ELearning.Enrollment.Domain;
using ELearning.SharedKernel.Infrastructure;
using Microsoft.EntityFrameworkCore;
namespace ELearning.Enrollment.Infrastructure;

public class LessonProgressRepository : GenericRepository<LessonProgress>
{
    public LessonProgressRepository(EnrollmentDbContext context) : base(context)
    {
    }

    public async Task<LessonProgress?> GetByLessonId(Guid lessonId,Guid enrollmentId)
    {
        return await DbSet.Where(l=>l.LessonId==lessonId && l.EnrollmentId ==enrollmentId).FirstOrDefaultAsync();
    }

}