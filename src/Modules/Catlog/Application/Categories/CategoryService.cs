using ELearning.Catalog.Application.Dtos;
using ELearning.Catalog.Domain;
using ELearning.Catalog.Infrastructure;
using ELearning.SharedKernel.Application;
using ELearning.SharedKernel.Application.Exceptions;

namespace ELearning.Catalog.Application;

public class CategoryService : GenericService<Category, CategoryDto, CategoryResponseDto>
{
    private readonly CourseRepository _courseRepository;

    public CategoryService(
        CategoryRepository categoryRepository,
        CourseRepository courseRepository,
        UnitOfWork uow)
        : base(categoryRepository, uow.SaveAsync)
    {
        _courseRepository = courseRepository;
    }

    protected override string EntityName => "Category";

    protected override Category BuildEntity(CategoryDto dto, Guid ownerId)
    {
        return new Category
        {
            Name = dto.Name,
            Slug = dto.Slug
        };
    }

    protected override void ApplyChanges(Category entity, CategoryDto dto)
    {
        entity.Name = dto.Name;
        entity.Slug = dto.Slug;
    }

    protected override async Task<CategoryResponseDto> ToResponse(Category entity)
    {
        return new CategoryResponseDto
        {
            Id = entity.Id,
            Name = entity.Name,
            Slug = entity.Slug
        };
    }

    protected override async Task OnDeletingAsync(
        Category entity,
        CancellationToken cancellationToken)
    {
        if (await _courseRepository.AnyByCategoryAsync(entity.Id, cancellationToken))
            throw new ConflictException("Category has courses and cannot be deleted.");
    }
}
