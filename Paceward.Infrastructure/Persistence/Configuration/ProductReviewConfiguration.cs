using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EReview;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public sealed class ProductReviewConfiguration : IEntityTypeConfiguration<ProductReview>
    {
        public void Configure(EntityTypeBuilder<ProductReview> e)
        {
            e.ToTable("ProductReview");
            e.HasKey(x => x.ProductReviewId);

            e.Property(x => x.Comment)
                .HasMaxLength(1000)
                .IsRequired();

            e.Property(x => x.CreatedAtUtc)
                .HasColumnType("datetime2")
                .IsRequired();

            e.HasIndex(x => x.ProductId);
            e.HasIndex(x => new { x.OrderId, x.ProductVariantId, x.CustomerId }).IsUnique();
        }
    }
}
