using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public sealed class PointTransactionConfiguration : IEntityTypeConfiguration<PointTransaction>
    {
        public void Configure(EntityTypeBuilder<PointTransaction> e)
        {
            e.ToTable("PointTransaction");
            e.HasKey(x => x.PointTransactionId);

            e.Property(x => x.Note)
                .HasMaxLength(500);

            e.Property(x => x.CreatedAtUtc)
                .HasColumnType("datetime2")
                .IsRequired();

            e.HasIndex(x => new { x.CustomerId, x.CreatedAtUtc });

            e.HasOne(x => x.Customer)
                .WithMany()
                .HasForeignKey(x => x.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(x => x.Order)
                .WithMany()
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(x => x.CustomerVoucher)
                .WithMany(x => x.PointTransactions)
                .HasForeignKey(x => x.CustomerVoucherId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}
