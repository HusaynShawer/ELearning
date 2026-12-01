using System.ComponentModel.DataAnnotations;
namespace ELearning.Catalog.Application.Dtos;

public class CategoryDto
{
    [Required]
    public string Name { get; set; } = default!;
    public string Slug { get; set; } = default!;
}

public class CategoryResponseDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = default!;
    public string Slug { get; set; } = default!;
}
