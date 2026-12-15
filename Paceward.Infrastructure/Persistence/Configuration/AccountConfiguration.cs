using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public class AccountConfiguration : IEntityTypeConfiguration<Account>
    {
        public void Configure(EntityTypeBuilder<Account> e)
        {
            e.ToTable("Account");

            e.HasKey(x => x.IDAccount);

            e.Property(x => x.IDAccount)
                .ValueGeneratedOnAdd();

            e.Property(x => x.Email)
                .HasColumnType("varchar")
                .HasMaxLength(255);

            e.Property(x => x.PasswordHash)
                .HasMaxLength(512);

            e.Property(x => x.CreatedAt)
                .HasColumnType("datetime2")
                .HasDefaultValueSql("GETDATE()")
                .IsRequired();

            e.Property(x => x.IsLocked)
                .IsRequired()
                .HasDefaultValue(false);

            e.Property(x => x.LockedUntilUtc)
                .HasColumnType("datetime2");

            e.Property(x => x.LockReason)
                .HasMaxLength(255);

            e.Property(x => x.LockUpdatedAtUtc)
                .HasColumnType("datetime2");

            e.Property(x => x.LockUpdatedBy);

            e.HasOne(x => x.Role)
                .WithMany(r => r.Accounts)
                .HasForeignKey(x => x.IDRole)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(x => x.Customer)
                .WithOne(c => c.Account)
                .HasForeignKey<UrbanStep.Domain.Entity.ECustomer.Customer>(c => c.IDAccount);

            e.HasMany(x => x.AccountBlocks)
                .WithOne(ab => ab.Account)
                .HasForeignKey(ab => ab.IDAccount);

            e.HasMany(x => x.RefreshTokens)
                .WithOne(rt => rt.Account)
                .HasForeignKey(rt => rt.AccountId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasMany(x => x.AccountLogins)
                .WithOne(al => al.Account)
                .HasForeignKey(al => al.IDAccount)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(x => x.Email)
                .IsUnique()
                .HasFilter("[Email] IS NOT NULL");
        }
    }
}
