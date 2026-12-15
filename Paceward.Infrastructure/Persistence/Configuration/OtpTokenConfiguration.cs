using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Domain.Entity.EOTP;

namespace UrbanStep.Infrastructure.Persistence.Configuration
{
    public class OtpTokenConfiguration : IEntityTypeConfiguration<OtpToken>
    {
        public void Configure(EntityTypeBuilder<OtpToken> builder)
        {
            builder.ToTable("otp_tokens");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Email)
                .IsRequired()
                .HasMaxLength(256);

            builder.Property(x => x.CodeHash)
                .IsRequired()
                .HasMaxLength(128); // Hex HMACSHA256 thường 64 chars, để 128 cho dư

            // Enum -> int (mặc định EF cũng map được)
            builder.Property(x => x.Purpose)
                .HasConversion<int>()
                .IsRequired();

            builder.Property(x => x.ExpiredAtUtc)
                .IsRequired();

            builder.Property(x => x.CreatedAtUtc)
                .IsRequired();

            builder.Property(x => x.FailedCount)
                .IsRequired()
                .HasDefaultValue(0);

            builder.Property(x => x.UsedAtUtc)
                .IsRequired(false);


            builder.Property(x => x.ResetTokenHash).HasMaxLength(128)
                .IsRequired(false);


            builder.Property(x => x.ResetTokenExpiredAtUtc)
                .IsRequired(false);

            // Index để query nhanh 
            builder.HasIndex(x => new { x.Email, x.Purpose, x.UsedAtUtc });
            builder.HasIndex(x => x.ExpiredAtUtc);
            builder.HasIndex(x => x.ResetTokenExpiredAtUtc);
        }
    }
}
