using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public class ProductOverViewConfiguration : IEntityTypeConfiguration<ProductOverview>
    {
        public void Configure(EntityTypeBuilder<ProductOverview> b)
        {
            b.ToTable("ProductOverview");

            b.HasKey(x => x.ProductOverviewId);

            b.Property(x => x.ProductOverviewId)
             .ValueGeneratedOnAdd();

            b.Property(x => x.TextContent)
             .IsRequired()
             .HasMaxLength(4000);

            b.Property(x => x.CreateDate)
             .HasDefaultValueSql("GETDATE()");  
        }
    }
}
