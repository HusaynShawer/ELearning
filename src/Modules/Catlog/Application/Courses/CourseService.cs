using ELearning.Catalog.Application.Dtos;
using ELearning.Catalog.Domain;
using ELearning.Catalog.Infrastructure;
using ELearning.Identity.Domain;
using ELearning.SharedKernel.Application;
using ELearning.SharedKernel.Application.Exceptions;
using Microsoft.AspNetCore.Identity;

namespace ELearning.Catalog.Application;

public class CourseService : GenericService<Course, CourseRequestDto, CourseResponseDto>
{
    private readonly CourseRepository _courseRepo;
    private readonly UserManager<ApplicationUser> _userManager;
    public CourseService(CourseRepository courseRepository, UnitOfWork uow,
                        UserManager<ApplicationUser> userManager)
        : base(courseRepository, uow.SaveAsync)
    {
        _courseRepo = courseRepository;
        _userManager = userManager;
        
    }

    protected override string EntityName => "Course";

    protected override Course BuildEntity(CourseRequestDto dto, Guid ownerId)
    {
        return new Course
        {
            Title = dto.Title,
            Slug = dto.Slug,
            Description = dto.Description,
            ThumbnailUrl = dto.ThumbnailUrl,
            Price = dto.Price,
            Currency = "EGP",
            Level = dto.Level,
            Status = dto.Status,
            CategoryId = dto.CategoryId,
            InstructorId = ownerId,
            Sections = dto.Sections.Select(s => new Section
            {
                Title = s.Title,
                Order = s.Order,
                CreatedByUserId = ownerId,
                Lessons = s.Lessons.Select(l => new Lesson
                {
                    Title = l.Title,
                    Order = l.Order,
                    Type = l.Type,
                    ContentUrl = l.ContentUrl,
                    DurationSeconds = l.DurationSeconds,
                    IsFreePreview = l.IsFreePreview,
                    CreatedByUserId = ownerId
                }).ToList()
            }).ToList()
        };
    }

    protected override void ApplyChanges(Course entity, CourseRequestDto dto)
    {
        entity.Title = dto.Title;
        entity.Slug = dto.Slug;
        entity.Description = dto.Description;
        entity.ThumbnailUrl = dto.ThumbnailUrl;
        entity.Price = dto.Price;
        entity.Level = dto.Level;
        entity.Status = dto.Status;
        entity.CategoryId = dto.CategoryId;
    }

    protected override async Task<CourseResponseDto> ToResponse(Course course)
    {
        var getInstructorName =_userManager.FindByIdAsync(course.InstructorId.ToString());
        if (getInstructorName is null)
            throw new ForbiddenException("this course have no instructor"); 

        return new CourseResponseDto
        {
            CourseId = course.Id,
            Title = course.Title,
            Slug = course.Slug,
            Description = course.Description,
            ThumbnailUrl = course.ThumbnailUrl,
            Price = course.Price,
            Level = course.Level,
            Status = course.Status,
            CategoryId = course.CategoryId,
            InstructorId = course.InstructorId,
            InstructorName = getInstructorName.ToString(),
            Sections = course.Sections.Select(s => new SectionWithCourseDto
            {
                Title = s.Title,
                Order = s.Order,
                Lessons = s.Lessons.Select(l => new LessonWithSectionDto
                {
                    Id = l.Id,
                    Title = l.Title,
                    Order = l.Order,
                    Type = l.Type,
                    ContentUrl = l.ContentUrl,
                    DurationSeconds = l.DurationSeconds,
                    IsFreePreview = l.IsFreePreview
                }).ToList()
            }).ToList()
        };
    }

    protected override Task<Course?> FindForResponseAsync(
        Guid id,
        CancellationToken cancellationToken)
    {
        return _courseRepo.GetCourseByIdAsync(id, cancellationToken);
    }

    protected override Task<bool> CanManageAsync(
        Course entity,
        Guid requesterId,
        bool isAdmin,
        CancellationToken cancellationToken)
    {
        return Task.FromResult(
            isAdmin ||
            entity.InstructorId == requesterId ||
            entity.CreatedByUserId == requesterId);
    }

    public async Task<bool> IsOwnerAsync(
        Guid courseId,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var course = await _courseRepo.GetByIdAsync(courseId, cancellationToken);
        return course is not null && course.InstructorId == userId;
    }
}
