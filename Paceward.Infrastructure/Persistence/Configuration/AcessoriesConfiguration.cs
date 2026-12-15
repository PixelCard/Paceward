using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.ECategory;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public class AcessoriesConfiguration : IEntityTypeConfiguration<Accessories>
    { 
        public void Configure(EntityTypeBuilder<Accessories> b)
        {
            b.ToTable("Accessories");

            b.HasKey(x => x.AccessoriesID);

            b.Property(x => x.AccessoriesID)
             .ValueGeneratedOnAdd();

            b.Property(x => x.Name)
                 .IsRequired()
                 .HasMaxLength(200);
        }
    }
}
