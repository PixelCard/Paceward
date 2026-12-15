using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EVariant;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public class VariantImgConfiguration : IEntityTypeConfiguration<VariantImage>
    {
        public void Configure(EntityTypeBuilder<VariantImage> b)
        {
            b.ToTable("VariantImage");

            b.HasKey(x => x.Id);

            b.Property(x => x.Id)
             .ValueGeneratedOnAdd();

            b.Property(x => x.ProductId)
             .IsRequired();

            b.Property(x => x.VariantId)
             .IsRequired();

            b.Property(x => x.OptionalValueId);

            b.Property(x => x.Url)
             .IsRequired()
             .HasMaxLength(1024);

            b.Property(x => x.SortOrder)
             .HasDefaultValue(0)
             .IsRequired();

            b.Property(x => x.DescriptionImg)
             .HasMaxLength(500);

            // N-1: VariantImage -> Product (khong cascade de tranh multiple-cascade-path)
            b.HasOne<Domain.Entity.EProduct.Product>()
             .WithMany()
             .HasForeignKey(x => x.ProductId)
             .OnDelete(DeleteBehavior.NoAction);

            // N-1: VariantImage -> ProductVariant
            b.HasOne(x => x.Variant)
             .WithMany(v => v.VariantImages)
             .HasForeignKey(x => x.VariantId)
             .OnDelete(DeleteBehavior.Cascade);

            // N-1: VariantImage -> OptionalValue (nullable)
            b.HasOne(x => x.OptionalValue)
             .WithMany(v => v.VariantImages)
             .HasForeignKey(x => x.OptionalValueId)
             .OnDelete(DeleteBehavior.SetNull);

            b.HasIndex(x => x.ProductId);
            b.HasIndex(x => new { x.VariantId, x.SortOrder });
            b.HasIndex(x => x.OptionalValueId);
        }
    }
}
