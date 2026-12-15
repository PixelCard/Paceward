using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.ECart;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public class CartItemConfiguration : IEntityTypeConfiguration<CartItem>
    {
        public void Configure(EntityTypeBuilder<CartItem> builder)
        {
            builder.ToTable("CartItem");

            // Primary key
            builder.HasKey(x => x.ID);

            // Property
            builder.Property(x => x.CartID).IsRequired();

            builder.Property(x => x.Name)
                   .HasMaxLength(255)
                   .IsRequired();

            builder.Property(x => x.OptionSummary)
                   .HasMaxLength(500);

            builder.Property(x => x.ImageUrl)
                   .HasMaxLength(500);

            builder.Property(x => x.UnitPrice)
                   .HasColumnType("decimal(18,2)")
                   .HasDefaultValue(0m);

            builder.Property(x => x.Quantity)
                   .HasDefaultValue(1);

            builder.Property(x => x.CreatedAt)
                   .HasDefaultValueSql("GETUTCDATE()");

            builder.Property(x => x.IsSelected)
                   .HasDefaultValue(true);

            // FK tới Cart
            builder.HasOne(x => x.Cart)
                   .WithMany(c => c.Items)
                   .HasForeignKey(x => x.CartID)
                   .OnDelete(DeleteBehavior.Cascade);

            builder.Property(x => x.ProductVariantID).IsRequired();

            builder.HasOne(x => x.ProductVariant)
                   .WithMany() // hoặc .WithMany(pv => pv.CartItems) nếu bạn có collection
                   .HasForeignKey(x => x.ProductVariantID)
                   .OnDelete(DeleteBehavior.Restrict); // tránh xóa variant kéo theo xóa cartitem lịch sử

            builder.HasOne(x => x.OptionalValue)
                   .WithMany()
                   .HasForeignKey(x => x.OptionalValueID)
                   .OnDelete(DeleteBehavior.Restrict);

            // Index gợi ý
            builder.HasIndex(x => x.CartID).HasDatabaseName("IX_CartItem_CartID");
            // A variant can appear in many carts; only enforce uniqueness inside one cart by option.
            builder.HasIndex(x => new { x.CartID, x.ProductVariantID, x.OptionalValueID })
                   .IsUnique()
                   .HasDatabaseName("IX_CartItem_CartID_ProductVariantID_OptionalValueID")
                   .HasFilter(null);
            builder.HasIndex(x => x.ProductVariantID).HasDatabaseName("IX_CartItem_ProductVariantID");
            builder.HasIndex(x => x.OptionalValueID).HasDatabaseName("IX_CartItem_OptionalValueID");

            // Check constraints
            builder.HasCheckConstraint("CK_CartItem_Quantity_Positive", "[Quantity] > 0")
                   .HasCheckConstraint("CK_CartItem_UnitPrice_NonNegative", "[UnitPrice] >= 0");
        }
    }
}
