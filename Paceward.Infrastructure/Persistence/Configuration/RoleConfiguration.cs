using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public class RoleConfiguration : IEntityTypeConfiguration<Role>
    {
        public void Configure(EntityTypeBuilder<Role> builder)
        {
            builder.ToTable("Role");

            builder.HasKey(r => r.IDRole);

            builder.Property(r => r.TenRole)
                   .IsRequired()
                   .HasMaxLength(100);

            builder.Property(r => r.IDRole)
                   .ValueGeneratedOnAdd(); 

            builder.HasData(
                Enum.GetValues(typeof(RoleName))
                    .Cast<RoleName>()
                    .Select(r => new Role
                    {
                        IDRole = (int)r,
                        TenRole = r.ToString()
                    })
            );
        }
    }
}
