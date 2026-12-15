using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.Token;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public class RefreshTokenConfiguration : IEntityTypeConfiguration<RefreshToken>
    {
        public void Configure(EntityTypeBuilder<RefreshToken> builder)
        {
            builder.ToTable("RefreshToken");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Token).IsRequired().HasMaxLength(256);
            builder.Property(x => x.JwtId).IsRequired();

            // Setup khóa ngoại với Account
            builder.HasOne(x => x.Account)
                   .WithMany(a => a.RefreshTokens) // Hoặc .WithMany(a => a.RefreshTokens) nếu bên Account có list
                   .HasForeignKey(x => x.AccountId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
