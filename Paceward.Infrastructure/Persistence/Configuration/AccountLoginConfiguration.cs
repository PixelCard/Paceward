using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public class AccountLoginConfiguration : IEntityTypeConfiguration<AccountLogin>
    {
        public void Configure(EntityTypeBuilder<AccountLogin> e)
        {
            e.ToTable("AccountLogins");

            e.HasKey(x => new { x.LoginProvider, x.ProviderKey });

            e.Property(x => x.LoginProvider)
                .HasColumnType("varchar")
                .HasMaxLength(50)
                .IsRequired();

            e.Property(x => x.ProviderKey)
                .HasColumnType("varchar")
                .HasMaxLength(255)
                .IsRequired();

            e.Property(x => x.LinkedAt)
                .HasColumnType("datetime2")
                .HasDefaultValueSql("GETDATE()")
                .IsRequired();

            e.HasIndex(x => x.IDAccount);
        }
    }
}
