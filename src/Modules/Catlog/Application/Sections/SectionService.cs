using ELearning.Catalog.Application.Dtos;
using ELearning.Catalog.Domain;
using ELearning.Catalog.Infrastructure;
using ELearning.SharedKernel.Application;
using ELearning.SharedKernel.Application.Exceptions;

namespace ELearning.Catalog.Application;

public class SectionService : GenericService<Section, SectionDto, SectionDto>
{
    private readonly SectionRepository _sectionRepository;
    private readonly CourseRepository _courseRepository;

    public SectionService(
        SectionRepository sectionRepository,
        CourseRepository courseRepository,
        UnitOfWork uow)
        : base(sectionRepository, uow.SaveAsync)
    {
        _sectionRepository = sectionRepository;
        _courseRepository = courseRepository;
    }

    protected override string EntityName => "Section";

    protected override Section BuildEntity(SectionDto dto, Guid ownerId)
    {
        return new Section
        {
            CourseId = dto.CourseId,
            Title = dto.Title,
            Order = dto.Order,
            Lessons = dto.Lessons.Select(l => new Lesson
            {
                Title = l.Title,
                Type = l.Type,
                ContentUrl = l.ContentUrl,
                DurationSeconds = l.DurationSeconds,
                Order = l.Order,
                IsFreePreview = l.IsFreePreview,
                CreatedByUserId = ownerId
            }).ToList()
        };
    }

    protected override void ApplyChanges(Section entity, SectionDto dto)
    {
        entity.Title = dto.Title;
        entity.Order = dto.Order;
    }

    protected override async Task<SectionDto> ToResponse(Section entity)
    {
        return new SectionDto
        {
            Id = entity.Id,
            CourseId = entity.CourseId,
            Title = entity.Title,
            Order = entity.Order,
            Lessons = entity.Lessons
                .OrderBy(l => l.Order)
                .Select(l => new LessonWithSectionDto
                {
                    Id = l.Id,
                    Title = l.Title,
                    Type = l.Type,
                    ContentUrl = l.ContentUrl,
                    DurationSeconds = l.DurationSeconds,
                    Order = l.Order,
                    IsFreePreview = l.IsFreePreview
                })
                .ToList()
        };
    }

    protected override async Task ValidateCreateAsync(
        SectionDto dto,
        Guid ownerId,
        bool isAdmin,
        CancellationToken cancellationToken)
    {
        var course = await _courseRepository.GetByIdAsync(dto.CourseId, cancellationToken)
            ?? throw new NotFoundException("Course not found.");

        if (course.InstructorId != ownerId)
            throw new ForbiddenException("Only the course owner can add a section to this course.");
    }

    protected override Task<Section?> FindForResponseAsync(
        Guid id,
        CancellationToken cancellationToken)
    {
        return _sectionRepository.GetWithLessonsAsync(id, cancellationToken);
    }

    protected override async Task<bool> CanManageAsync(
        Section entity,
        Guid requesterId,
        bool isAdmin,
        CancellationToken cancellationToken)
    {
        if (isAdmin)
            return true;

        var course = await _courseRepository.GetByIdAsync(entity.CourseId, cancellationToken);
        return course is not null && course.InstructorId == requesterId;
    }

    public async Task<IReadOnlyList<SectionDto>> GetByCourseIdAsync(
        Guid courseId,
        CancellationToken cancellationToken = default)
    {
        var sections = await _sectionRepository.GetByCourseIdAsync(courseId, cancellationToken);
        var results = new List<SectionDto>(sections is IReadOnlyCollection<Section> col ? col.Count : 0);

        foreach (var section in sections)
        {
            cancellationToken.ThrowIfCancellationRequested();
            results.Add(await ToResponse(section));
        }

        return results;
}
}
