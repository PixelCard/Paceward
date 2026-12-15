namespace UrbanStep.Application.Interface.Common.UnitOfWork
{
    public interface IUnitOfWorkApplication
    {
        Task BeginTransactionAsync(CancellationToken ct = default);
        Task CommitAsync(CancellationToken ct = default);
        Task RollbackAsync(CancellationToken ct = default);
        Task<int> SaveChangesAsync(CancellationToken ct = default);

    }
}
