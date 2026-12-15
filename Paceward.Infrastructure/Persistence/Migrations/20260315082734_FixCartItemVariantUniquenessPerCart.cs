using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class FixCartItemVariantUniquenessPerCart : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CartItem_ProductVariantID",
                table: "CartItem");

            migrationBuilder.CreateIndex(
                name: "IX_CartItem_CartID_ProductVariantID",
                table: "CartItem",
                columns: new[] { "CartID", "ProductVariantID" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CartItem_ProductVariantID",
                table: "CartItem",
                column: "ProductVariantID");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CartItem_CartID_ProductVariantID",
                table: "CartItem");

            migrationBuilder.DropIndex(
                name: "IX_CartItem_ProductVariantID",
                table: "CartItem");

            migrationBuilder.CreateIndex(
                name: "IX_CartItem_ProductVariantID",
                table: "CartItem",
                column: "ProductVariantID",
                unique: true);
        }
    }
}
