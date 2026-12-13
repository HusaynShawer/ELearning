using ELearning.SharedKernel.Application.Abstractions;
using ELearning.SharedKernel.Application.Exceptions;

namespace ELearning.SharedKernel.Application;

public abstract class GenericService<TEntity, TRequestDto, TResponseDto>
    where TEntity : BaseEntity
{
    private readonly Func<CancellationToken, Task> _saveChanges;

    protected IGenericRepository<TEntity> Repository { get; }

    protected abstract string EntityName { get; }

    protected GenericService(
        IGenericRepository<TEntity> repository,
        Func<CancellationToken, Task> saveChanges)
    {
        Repository = repository;
        _saveChanges = saveChanges;
    }

    protected abstract TEntity BuildEntity(TRequestDto request, Guid ownerId);

    protected abstract void ApplyChanges(TEntity entity, TRequestDto request);

    protected abstract Task<TResponseDto> ToResponse(TEntity entity);

    protected virtual Task ValidateCreateAsync(
        TRequestDto request,
        Guid ownerId,
        bool isAdmin,
        CancellationToken cancellationToken)
    {
        return Task.CompletedTask;
    }

    protected virtual Task<TEntity?> FindForWriteAsync(
        Guid id,
        CancellationToken cancellationToken)
    {
        return Repository.GetByIdAsync(id, cancellationToken);
    }

    protected virtual Task<TEntity?> FindForResponseAsync(
        Guid id,
        CancellationToken cancellationToken)
    {
        return Repository.GetByIdAsync(id, cancellationToken);
    }

    protected virtual async Task<IReadOnlyList<TEntity>> GetAllForResponseAsync(
        CancellationToken cancellationToken)
    {
        return await Repository.GetAllAsync(cancellationToken);
    }

    protected virtual Task<bool> CanManageAsync(
        TEntity entity,
        Guid requesterId,
        bool isAdmin,
        CancellationToken cancellationToken)
    {
        return Task.FromResult(isAdmin || entity.CreatedByUserId == requesterId);
    }

    protected virtual Task OnDeletingAsync(
        TEntity entity,
        CancellationToken cancellationToken)
    {
        return Task.CompletedTask;
    }

    public virtual async Task<TResponseDto> CreateAsync(
        TRequestDto request,
        Guid ownerId,
        bool isAdmin = false,
        CancellationToken cancellationToken = default)
    {
        await ValidateCreateAsync(request, ownerId, isAdmin, cancellationToken);

        var entity = BuildEntity(request, ownerId);
        entity.CreatedByUserId = ownerId;

        await Repository.AddAsync(entity, cancellationToken);
        await _saveChanges(cancellationToken);

        return await ToResponse(entity);
    }

    public virtual async Task<TResponseDto> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var entity = await FindForResponseAsync(id, cancellationToken)
            ?? throw new NotFoundException($"{EntityName} not found.");

        return await ToResponse(entity);
    }

    public virtual async Task<IReadOnlyList<TResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var entities = await GetAllForResponseAsync(cancellationToken);
        var results = new List<TResponseDto>();
        foreach(var entity in entities)
        {
            cancellationToken.ThrowIfCancellationRequested();
            results.Add(await ToResponse(entity));
        }
        return results;
    }

    public virtual async Task<TResponseDto> UpdateAsync(
        Guid id,
        TRequestDto request,
        Guid requesterId,
        bool isAdmin,
        CancellationToken cancellationToken = default)
    {
        var entity = await GetForWriteAsync(id, cancellationToken);

        await EnsureCanManageAsync(entity, requesterId, isAdmin, cancellationToken);

        ApplyChanges(entity, request);
        Repository.Update(entity);
        await _saveChanges(cancellationToken);

        var updated = await FindForResponseAsync(id, cancellationToken) ?? entity;
        return await ToResponse(updated);
    }

    public virtual async Task DeleteAsync(
        Guid id,
        Guid requesterId,
        bool isAdmin,
        CancellationToken cancellationToken = default)
    {
        var entity = await GetForWriteAsync(id, cancellationToken);

        await EnsureCanManageAsync(entity, requesterId, isAdmin, cancellationToken);
        await OnDeletingAsync(entity, cancellationToken);

        Repository.Remove(entity);
        await _saveChanges(cancellationToken);
    }

    protected async Task<TEntity> GetForWriteAsync(
        Guid id,
        CancellationToken cancellationToken)
    {
        return await FindForWriteAsync(id, cancellationToken)
            ?? throw new NotFoundException($"{EntityName} not found.");
    }

    protected async Task EnsureCanManageAsync(
        TEntity entity,
        Guid requesterId,
        bool isAdmin,
        CancellationToken cancellationToken)
    {
        if (!await CanManageAsync(entity, requesterId, isAdmin, cancellationToken))
            throw new ForbiddenException(
                $"You do not have permission to modify this {EntityName.ToLowerInvariant()}.");
    }

    protected Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return _saveChanges(cancellationToken);
    }
}
