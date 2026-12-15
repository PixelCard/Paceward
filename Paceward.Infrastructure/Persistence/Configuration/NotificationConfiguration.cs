using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.ENotification;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public sealed class NotificationConfiguration : IEntityTypeConfiguration<Notification>
    {
        public void Configure(EntityTypeBuilder<Notification> e)
        {
            e.ToTable("Notification");
            e.HasKey(x => x.NotificationId);

            e.Property(x => x.NotificationId)
                .HasColumnName("IDNotification")
                .ValueGeneratedOnAdd();

            e.Property(x => x.AccountId)
                .HasColumnName("IDAccount")
                .IsRequired();

            e.Property(x => x.SubjectType)
                .HasColumnName("SubjectType")
                .IsRequired();

            e.Property(x => x.SubjectId)
                .HasColumnName("SubjectID")
                .IsRequired();

            e.Property(x => x.Title)
                .HasMaxLength(200)
                .IsRequired();

            e.Property(x => x.Description)
                .HasMaxLength(1000)
                .IsRequired();

            e.Property(x => x.CreatedAt)
                .HasColumnType("datetime")
                .IsRequired();

            e.Property(x => x.IsRead)
                .HasDefaultValue(false)
                .IsRequired();

            e.HasIndex(x => new { x.AccountId, x.IsRead, x.CreatedAt });

            e.HasOne<Account>()
                .WithMany()
                .HasForeignKey(x => x.AccountId)
                .HasPrincipalKey(x => x.IDAccount)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
