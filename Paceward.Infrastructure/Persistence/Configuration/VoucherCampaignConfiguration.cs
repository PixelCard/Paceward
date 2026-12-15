using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EVoucher;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public sealed class VoucherCampaignConfiguration : IEntityTypeConfiguration<VoucherCampaign>
    {
        public void Configure(EntityTypeBuilder<VoucherCampaign> e)
        {
            e.ToTable("VoucherCampaign");
            e.HasKey(x => x.VoucherCampaignId);

            e.Property(x => x.Name)
                .IsRequired()
                .HasMaxLength(200);

            e.Property(x => x.CodePrefix)
                .IsRequired()
                .HasMaxLength(20);

            e.Property(x => x.DiscountValue)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            e.Property(x => x.MinimumOrderAmount)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            e.Property(x => x.PointCost)
                .HasDefaultValue(0)
                .IsRequired();

            e.Property(x => x.TotalQuantity)
                .HasDefaultValue(0)
                .IsRequired();

            e.Property(x => x.RedeemedQuantity)
                .HasDefaultValue(0)
                .IsRequired();

            e.Property(x => x.StartAtUtc)
                .HasColumnType("datetime2")
                .IsRequired();

            e.Property(x => x.EndAtUtc)
                .HasColumnType("datetime2")
                .IsRequired();

            e.HasIndex(x => x.Name);
            e.HasIndex(x => x.CodePrefix);
        }
    }
}
