using ELearning.Catalog.Application.Abstractions;
using ELearning.Catalog.Application.Dtos;
using ELearning.Catalog.Domain;
using ELearning.Catalog.Infrastructure;
using ELearning.SharedKernel.Application;
using ELearning.SharedKernel.Application.Exceptions;

namespace ELearning.Catalog.Application;

public class LessonService : GenericService<Lesson, LessonDto, LessonDto>
{
    private readonly LessonRepository _lessonRepository;
    private readonly SectionRepository _sectionRepository;
    private readonly CourseRepository _courseRepository;
    private readonly IVideoStorageService _videoStorageService;

    public LessonService(
        LessonRepository lessonRepository,
        IVideoStorageService videoStorageService,
        SectionRepository sectionRepository,
        CourseRepository courseRepository,
        UnitOfWork uow)
        : base(lessonRepository, uow.SaveAsync)
    {
        _lessonRepository = lessonRepository;
        _sectionRepository = sectionRepository;
        _courseRepository = courseRepository;
        _videoStorageService = videoStorageService;
    }

    protected override string EntityName => "Lesson";

    protected override Lesson BuildEntity(LessonDto dto, Guid ownerId)
    {
        return new Lesson
        {
            SectionId = dto.SectionId,
            Title = dto.Title,
            Type = dto.Type,
            ContentUrl = dto.ContentUrl,
            DurationSeconds = dto.DurationSeconds,
            Order = dto.Order,
            IsFreePreview = dto.IsFreePreview
        };
    }

    protected override void ApplyChanges(Lesson entity, LessonDto dto)
    {
        entity.Title = dto.Title;
        entity.Type = dto.Type;
        entity.ContentUrl = dto.ContentUrl;
        entity.DurationSeconds = dto.DurationSeconds;
        entity.Order = dto.Order;
        entity.IsFreePreview = dto.IsFreePreview;
    }

    protected override async Task<LessonDto> ToResponse(Lesson lesson)
    {
        return new LessonDto
        {
            Id = lesson.Id,
            SectionId = lesson.SectionId,
            Title = lesson.Title,
            Type = lesson.Type,
            ContentUrl = lesson.ContentUrl,
            DurationSeconds = lesson.DurationSeconds,
            Order = lesson.Order,
            IsFreePreview = lesson.IsFreePreview
        };
    }

    protected override async Task ValidateCreateAsync(
        LessonDto dto,
        Guid ownerId,
        bool isAdmin,
        CancellationToken cancellationToken)
    {
        var course = await GetCourseBySectionIdAsync(dto.SectionId, cancellationToken);

        if (course.InstructorId != ownerId)
            throw new ForbiddenException("Only the course owner can add a lesson to this section.");
    }

    protected override async Task<bool> CanManageAsync(
        Lesson entity,
        Guid requesterId,
        bool isAdmin,
        CancellationToken cancellationToken)
    {
        if (isAdmin)
            return true;

        var section = await _sectionRepository.GetByIdAsync(entity.SectionId, cancellationToken);
        if (section is null)
            return false;

        var course = await _courseRepository.GetByIdAsync(section.CourseId, cancellationToken);
        return course is not null && course.InstructorId == requesterId;
    }

    protected override async Task OnDeletingAsync(
        Lesson entity,
        CancellationToken cancellationToken)
    {
        if (!string.IsNullOrWhiteSpace(entity.ContentUrl))
            await _videoStorageService.DeleteAsync(entity.ContentUrl, cancellationToken);
    }

    public async Task<IReadOnlyList<LessonDto>> GetBySectionIdAsync(
        Guid sectionId,
        CancellationToken cancellationToken = default)
    {
        var lessons = await _lessonRepository.GetBySectionIdAsync(sectionId, cancellationToken);
        var results = new List<LessonDto>(lessons is IReadOnlyCollection<Lesson> col ? col.Count : 0);

        foreach (var lesson in lessons)
        {
            cancellationToken.ThrowIfCancellationRequested();
            results.Add(await ToResponse(lesson));
        }

        return results;
    }

    public async Task<IReadOnlyList<LessonDto>> GetByCourseIdAsync(
        Guid courseId,
        CancellationToken cancellationToken = default)
    {
        var sections = await _sectionRepository.GetByCourseIdAsync(courseId, cancellationToken);
        var orderedLessons = sections
            .SelectMany(s => s.Lessons)
            .OrderBy(l => l.Order)
            .ToList();

        var results = new List<LessonDto>(orderedLessons.Count);

        foreach (var lesson in orderedLessons)
        {
            cancellationToken.ThrowIfCancellationRequested();
            results.Add(await ToResponse(lesson));
        }

        return results;
    }

    public async Task UploadVideoAsync(
        Guid lessonId,
        Guid ownerId,
        bool isAdmin,
        IFormFile video,
        CancellationToken cancellationToken)
    {
        var lesson = await _lessonRepository.GetByIdAsync(lessonId, cancellationToken)
            ?? throw new NotFoundException("Lesson not found.");

        var course = await GetCourseBySectionIdAsync(lesson.SectionId, cancellationToken);

        if (!isAdmin && course.InstructorId != ownerId)
            throw new ForbiddenException("You do not have permission to upload a video for this lesson.");

        lesson.ContentUrl = await _videoStorageService.UploadAsync(
            video,
            lessonId,
            cancellationToken
        );

        await SaveChangesAsync(cancellationToken);
    }

    public async Task<Course> GetCourseByLessonIdAsync(
        Guid lessonId,
        CancellationToken cancellationToken = default)
    {
        var lesson = await _lessonRepository.GetByIdAsync(lessonId, cancellationToken)
            ?? throw new NotFoundException("Lesson not found.");

        return await GetCourseBySectionIdAsync(lesson.SectionId, cancellationToken);
    }

    public async Task<Course> GetCourseBySectionIdAsync(
        Guid sectionId,
        CancellationToken cancellationToken = default)
    {
        var section = await _sectionRepository.GetByIdAsync(sectionId, cancellationToken)
            ?? throw new NotFoundException("Section not found.");

        return await _courseRepository.GetByIdAsync(section.CourseId, cancellationToken)
            ?? throw new NotFoundException("Course not found.");
    }
}
