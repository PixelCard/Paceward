using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ChinhSuaBangAccountLoginGoogle : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Account_Role_IDRole",
                table: "Account");

            migrationBuilder.AlterColumn<string>(
                name: "Pass",
                table: "Account",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AddColumn<string>(
                name: "AuthProvider",
                table: "Account",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "Local");

            migrationBuilder.AddColumn<string>(
                name: "GoogleId",
                table: "Account",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Account_GoogleId",
                table: "Account",
                column: "GoogleId",
                filter: "[GoogleId] IS NOT NULL");

            migrationBuilder.AddForeignKey(
                name: "FK_Account_Role_IDRole",
                table: "Account",
                column: "IDRole",
                principalTable: "Role",
                principalColumn: "IDRole",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Account_Role_IDRole",
                table: "Account");

            migrationBuilder.DropIndex(
                name: "IX_Account_GoogleId",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "AuthProvider",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "GoogleId",
                table: "Account");

            migrationBuilder.AlterColumn<string>(
                name: "Pass",
                table: "Account",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100,
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Account_Role_IDRole",
                table: "Account",
                column: "IDRole",
                principalTable: "Role",
                principalColumn: "IDRole",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
