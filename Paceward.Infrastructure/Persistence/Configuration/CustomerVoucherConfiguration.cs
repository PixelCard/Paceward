using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public sealed class CustomerVoucherConfiguration : IEntityTypeConfiguration<CustomerVoucher>
    {
        public void Configure(EntityTypeBuilder<CustomerVoucher> e)
        {
            e.ToTable("CustomerVoucher");
            e.HasKey(x => x.CustomerVoucherId);

            e.Property(x => x.Code)
                .IsRequired()
                .HasMaxLength(64);

            e.Property(x => x.RedeemedAtUtc)
                .HasColumnType("datetime2")
                .IsRequired();

            e.Property(x => x.ExpiredAtUtc)
                .HasColumnType("datetime2")
                .IsRequired();

            e.Property(x => x.UsedAtUtc)
                .HasColumnType("datetime2");

            e.HasIndex(x => x.Code).IsUnique();
            e.HasIndex(x => new { x.CustomerId, x.Status });

            e.HasOne(x => x.VoucherCampaign)
                .WithMany(x => x.CustomerVouchers)
                .HasForeignKey(x => x.VoucherCampaignId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(x => x.Customer)
                .WithMany()
                .HasForeignKey(x => x.CustomerId)
                .OnDelete(DeleteBehavior.Cascade);

        }
    }
}
