using System.Linq.Expressions;

namespace UrbanStep.Application.Interface.Common
{
    public interface IRepository<TEntity, TKey>
        where TEntity : class
    {
        IQueryable<TEntity> Query(bool asNoTracking = true);
        Task<TEntity?> GetByIdAsync(TKey id, CancellationToken ct = default);

        Task AddAsync(TEntity entity, CancellationToken ct = default);
        Task AddRangeAsync(IEnumerable<TEntity> entities, CancellationToken ct = default);

        void Update(TEntity entity);
        void Remove(TEntity entity);

        Task<bool> AnyAsync(
            Expression<Func<TEntity, bool>> predicate,
            CancellationToken ct = default
        );

        Task<int> SaveChangesAsync(CancellationToken ct = default);


        //Hàm remove những token đã hết hạn khi login
        void RemoveRange(IEnumerable<TEntity> entities);
    }
}
