using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EOptional;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public class OptionalValueConfiguration : IEntityTypeConfiguration<OptionalValue>
    {
        public void Configure(EntityTypeBuilder<OptionalValue> b)
        {
            b.ToTable("OptionalValue");

            b.HasKey(x => x.Id);

            b.Property(x => x.Id)
             .ValueGeneratedOnAdd();

            b.Property(x => x.OptionTypeId)
             .IsRequired();

            b.Property(x => x.Value)
             .IsRequired()
             .HasMaxLength(200);

            b.Property(x => x.SortOrder)
             .HasDefaultValue(0)
             .IsRequired();

            b.Property(x => x.Price)
                .HasPrecision(18, 2)
                .IsRequired();

            b.Property(x => x.CreatedAt)
             .HasColumnType("datetime2")
             .HasDefaultValueSql("GETUTCDATE()");

            // Đảm bảo 1 OptionType không có 2 value trùng tên
            b.HasIndex(x => new { x.OptionTypeId, x.Value })
             .IsUnique();

     
        }
    }
}
