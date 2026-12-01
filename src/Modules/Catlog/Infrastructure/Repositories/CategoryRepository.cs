using ELearning.Catalog.Domain;
using ELearning.SharedKernel.Infrastructure;

namespace ELearning.Catalog.Infrastructure;

public class CategoryRepository : GenericRepository<Category>
{
    public CategoryRepository(CatalogDbContext context) : base(context)
    {
    }
}
