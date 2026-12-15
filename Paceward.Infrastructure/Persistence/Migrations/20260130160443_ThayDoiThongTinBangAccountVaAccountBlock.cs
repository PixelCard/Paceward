using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThayDoiThongTinBangAccountVaAccountBlock : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsBlock",
                table: "AccountBlocks");

            migrationBuilder.DropColumn(
                name: "ReasonBlock",
                table: "AccountBlocks");

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAtUtc",
                table: "AccountBlocks",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<bool>(
                name: "IsLocked",
                table: "Account",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "LockReason",
                table: "Account",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "LockUpdatedAtUtc",
                table: "Account",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "LockUpdatedBy",
                table: "Account",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "LockedUntilUtc",
                table: "Account",
                type: "datetime2",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Account_Email",
                table: "Account",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Account_IsLocked",
                table: "Account",
                column: "IsLocked");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Account_Email",
                table: "Account");

            migrationBuilder.DropIndex(
                name: "IX_Account_IsLocked",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "CreatedAtUtc",
                table: "AccountBlocks");

            migrationBuilder.DropColumn(
                name: "IsLocked",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "LockReason",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "LockUpdatedAtUtc",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "LockUpdatedBy",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "LockedUntilUtc",
                table: "Account");

            migrationBuilder.AddColumn<bool>(
                name: "IsBlock",
                table: "AccountBlocks",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "ReasonBlock",
                table: "AccountBlocks",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");
        }
    }
}
