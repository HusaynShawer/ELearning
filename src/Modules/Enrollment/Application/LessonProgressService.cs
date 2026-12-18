using ELearning.Catalog.Infrastructure;
using ELearning.Enrollment.Application;
using ELearning.Enrollment.Domain;
using ELearning.Enrollment.Infrastructure;
using ELearning.SharedKernel.Application;
using ELearning.SharedKernel.Application.Exceptions;

public class LessonProgressService : GenericService<LessonProgress,LessonProgressDto,LessonProgressDto>
{
    private readonly LessonProgressRepository _lessonProgressRepository;
    public LessonProgressService(LessonProgressRepository lessonProgressRepository, EnrollmentUnitOfWork uow): base(lessonProgressRepository, uow.SaveAsync)
    {
        _lessonProgressRepository = lessonProgressRepository;    }

    protected override string EntityName => nameof(LessonProgress);

    protected override void ApplyChanges(LessonProgress entity, LessonProgressDto request)
    {
        entity.CompletedAtUtc = request.CompletedAtUtc;
        entity.LastPositionSeconds = request.LastPositionSeconds; 
    }

    protected override LessonProgress BuildEntity(LessonProgressDto request, Guid ownerId)
    {
        return new LessonProgress
        {
            EnrollmentId = request.EnrollmentId,
            LessonId = request.LessonId,
            LastPositionSeconds = request.LastPositionSeconds,
            CompletedAtUtc = request.CompletedAtUtc,
            IsCompleted = request.IsCompleted,
        };
    }

    protected override async Task<LessonProgressDto> ToResponse(LessonProgress entity)
    {
        return new LessonProgressDto
        {
            CompletedAtUtc = entity.CompletedAtUtc,
            IsCompleted = entity.IsCompleted,
            LastPositionSeconds = entity.LastPositionSeconds,
            LessonId = entity.LessonId,
            EnrollmentId = entity.EnrollmentId
        };
    }
    public override async Task<LessonProgressDto> UpdateAsync(Guid id, LessonProgressDto request, Guid requesterId, bool isAdmin, CancellationToken cancellationToken = default)
    { 
        var entity = await _lessonProgressRepository.GetByLessonId(id,request.EnrollmentId);
        if(entity is null)
        {
            throw new NotFoundException("this lesson dosent exisr");
        }
        ApplyChanges(entity, request);
        Repository.Update(entity);
        await SaveChangesAsync(cancellationToken);

        var updated = await FindForResponseAsync(id, cancellationToken) ?? entity;
        return await ToResponse(updated);
    }

    public async Task<LessonProgressDto> GetByLessonId(Guid lessonId,Guid enrollmentId)
    {
        var progress =  await _lessonProgressRepository.GetByLessonId(lessonId,enrollmentId);
        if (progress is null)
            throw new NotFoundException("leeson progress not found");
        return await ToResponse(progress);
    }
}

