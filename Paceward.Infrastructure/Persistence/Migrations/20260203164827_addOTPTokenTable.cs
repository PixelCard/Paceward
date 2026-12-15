using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class addOTPTokenTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "otp_tokens",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Email = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    Purpose = table.Column<int>(type: "int", nullable: false),
                    CodeHash = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    ExpiredAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    FailedCount = table.Column<int>(type: "int", nullable: false, defaultValue: 0),
                    UsedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_otp_tokens", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_otp_tokens_Email_Purpose_UsedAtUtc",
                table: "otp_tokens",
                columns: new[] { "Email", "Purpose", "UsedAtUtc" });

            migrationBuilder.CreateIndex(
                name: "IX_otp_tokens_ExpiredAtUtc",
                table: "otp_tokens",
                column: "ExpiredAtUtc");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "otp_tokens");
        }
    }
}
