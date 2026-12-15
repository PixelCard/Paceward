using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddResetTokenFieldsToOtpToken : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "ResetTokenExpiredAtUtc",
                table: "otp_tokens",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ResetTokenHash",
                table: "otp_tokens",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_otp_tokens_ResetTokenExpiredAtUtc",
                table: "otp_tokens",
                column: "ResetTokenExpiredAtUtc");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_otp_tokens_ResetTokenExpiredAtUtc",
                table: "otp_tokens");

            migrationBuilder.DropColumn(
                name: "ResetTokenExpiredAtUtc",
                table: "otp_tokens");

            migrationBuilder.DropColumn(
                name: "ResetTokenHash",
                table: "otp_tokens");
        }
    }
}
