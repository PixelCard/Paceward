using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ChinhSuaBangAccountDeLoginFb : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Account_IsLocked",
                table: "Account");

            migrationBuilder.AddColumn<int>(
                name: "AccountIDAccount1",
                table: "RefreshToken",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "FacebookId",
                table: "Account",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Account_FacebookId",
                table: "Account",
                column: "FacebookId",
                filter: "[FacebookId] IS NOT NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Account_FacebookId",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "AccountIDAccount1",
                table: "RefreshToken");

            migrationBuilder.DropColumn(
                name: "FacebookId",
                table: "Account");

            migrationBuilder.CreateIndex(
                name: "IX_Account_IsLocked",
                table: "Account",
                column: "IsLocked");
        }
    }
}
