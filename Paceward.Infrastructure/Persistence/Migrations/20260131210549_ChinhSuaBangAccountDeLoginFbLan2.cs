using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ChinhSuaBangAccountDeLoginFbLan2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_RefreshToken_Account_AccountIDAccount",
                table: "RefreshToken");

            migrationBuilder.DropIndex(
                name: "IX_RefreshToken_AccountIDAccount",
                table: "RefreshToken");

            migrationBuilder.DropColumn(
                name: "AccountIDAccount",
                table: "RefreshToken");

            migrationBuilder.DropColumn(
                name: "AccountIDAccount1",
                table: "RefreshToken");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "AccountIDAccount",
                table: "RefreshToken",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "AccountIDAccount1",
                table: "RefreshToken",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_RefreshToken_AccountIDAccount",
                table: "RefreshToken",
                column: "AccountIDAccount");

            migrationBuilder.AddForeignKey(
                name: "FK_RefreshToken_Account_AccountIDAccount",
                table: "RefreshToken",
                column: "AccountIDAccount",
                principalTable: "Account",
                principalColumn: "IDAccount");
        }
    }
}
