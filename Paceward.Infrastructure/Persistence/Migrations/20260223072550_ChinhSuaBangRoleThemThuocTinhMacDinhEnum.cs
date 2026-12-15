using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ChinhSuaBangRoleThemThuocTinhMacDinhEnum : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Role",
                columns: new[] { "IDRole", "TenRole" },
                values: new object[,]
                {
                    { 1, "Admin" },
                    { 2, "Customer" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Role",
                keyColumn: "IDRole",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Role",
                keyColumn: "IDRole",
                keyValue: 2);
        }
    }
}
