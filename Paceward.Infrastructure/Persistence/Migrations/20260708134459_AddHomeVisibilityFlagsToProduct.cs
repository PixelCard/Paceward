using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddHomeVisibilityFlagsToProduct : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsBestSeller",
                table: "Product",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "IsHot",
                table: "Product",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "IsVisibleOnHome",
                table: "Product",
                type: "bit",
                nullable: false,
                defaultValue: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsBestSeller",
                table: "Product");

            migrationBuilder.DropColumn(
                name: "IsHot",
                table: "Product");

            migrationBuilder.DropColumn(
                name: "IsVisibleOnHome",
                table: "Product");
        }
    }
}
