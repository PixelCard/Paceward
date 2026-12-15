using Microsoft.EntityFrameworkCore;
using UrbanStep.Infrastructure.Persistence;

namespace UrbanStep.Infrastructure.Repositories.CleanUpRefreshToken
{
    public sealed class CleanupRefreshToken
    {

        private readonly AppDbContext _db;

        public CleanupRefreshToken(AppDbContext db) => _db = db;

        public async Task<(int deletedExpired, int deletedUsedInvalidated)> HandleAsync(
            int keepUsedInvalidatedDays = 30,
            CancellationToken ct = default)
        {
            var now = DateTime.UtcNow;
            var cutoff = now.AddDays(-keepUsedInvalidatedDays);

            var deletedExpired = await _db.Database.ExecuteSqlInterpolatedAsync($@"
                    DELETE FROM RefreshToken
                    WHERE ExpiryDate <= {now}
                    ", ct);

            var deletedUsedInvalidated = await _db.Database.ExecuteSqlInterpolatedAsync($@"
                    DELETE FROM RefreshToken
                    WHERE (Used = 1 OR Invalidated = 1)
                      AND CreationDate <= {cutoff}
                    ", ct
            );

            return (deletedExpired, deletedUsedInvalidated);
        }
    }
}