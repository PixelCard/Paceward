using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddOptionalValueIdToVariantPrice : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "OptionalValueId",
                table: "VariantPrice",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_VariantPrice_VariantId_OptionalValueId",
                table: "VariantPrice",
                columns: new[] { "VariantId", "OptionalValueId" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_VariantPrice_VariantId_OptionalValueId",
                table: "VariantPrice");

            migrationBuilder.DropColumn(
                name: "OptionalValueId",
                table: "VariantPrice");
        }
    }
}
