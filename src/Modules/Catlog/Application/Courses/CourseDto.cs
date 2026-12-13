using System.ComponentModel.DataAnnotations;
using ELearning.Catalog.Domain;
namespace ELearning.Catalog.Application.Dtos;

public class CourseRequestDto
{
    public string Title { get; set; } = default!;
    public string Slug { get; set; } = default!;
    public string Description { get; set; } = default!;
    public string? ThumbnailUrl { get; set; }
    public decimal Price { get; set; }
    public CourseLevel Level { get; set; }
    public CourseStatus Status { get; set; } = CourseStatus.Draft;
    public Guid InstructorId { get; set; }
    public Guid CategoryId { get; set; }
    public ICollection<SectionWithCourseDto> Sections { get; set; } = new List<SectionWithCourseDto>();
}

public class CourseResponseDto
{
    public Guid CourseId { get; set; }
    public string Title { get; set; } = default!;
    public string Slug { get; set; } = default!;
    public string Description { get; set; } = default!;
    public string? ThumbnailUrl { get; set; }
    public decimal Price { get; set; }
    public CourseLevel Level { get; set; }
    public CourseStatus Status { get; set; }
    public Guid InstructorId { get; set; }
    public string? InstructorName {get; set;}
    public Guid CategoryId { get; set; }
    public ICollection<SectionWithCourseDto> Sections { get; set; } = new List<SectionWithCourseDto>();
}
