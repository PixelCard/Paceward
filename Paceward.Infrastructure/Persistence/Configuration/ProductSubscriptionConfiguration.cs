using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.ENotification;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public sealed class ProductSubscriptionConfiguration : IEntityTypeConfiguration<ProductSubscription>
    {
        public void Configure(EntityTypeBuilder<ProductSubscription> e)
        {
            e.ToTable("ProductSubscription");
            e.HasKey(x => x.ProductSubscriptionId);

            e.Property(x => x.ProductSubscriptionId)
                .HasColumnName("IDProductSubscription")
                .ValueGeneratedOnAdd();

            e.Property(x => x.AccountId)
                .HasColumnName("IDAccount")
                .IsRequired();

            e.Property(x => x.ProductId)
                .HasColumnName("IDProduct")
                .IsRequired();

            e.Property(x => x.CreatedAt)
                .HasColumnType("datetime")
                .IsRequired();

            e.HasIndex(x => new { x.AccountId, x.ProductId })
                .IsUnique();

            e.HasOne<Account>()
                .WithMany()
                .HasForeignKey(x => x.AccountId)
                .HasPrincipalKey(x => x.IDAccount)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne<Product>()
                .WithMany()
                .HasForeignKey(x => x.ProductId)
                .HasPrincipalKey(x => x.ProductID)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
