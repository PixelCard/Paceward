using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddOptionalValueIdToCartItem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CartItem_CartID_ProductVariantID",
                table: "CartItem");

            migrationBuilder.AddColumn<int>(
                name: "OptionalValueID",
                table: "CartItem",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_CartItem_CartID_ProductVariantID_OptionalValueID",
                table: "CartItem",
                columns: new[] { "CartID", "ProductVariantID", "OptionalValueID" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CartItem_OptionalValueID",
                table: "CartItem",
                column: "OptionalValueID");

            migrationBuilder.AddForeignKey(
                name: "FK_CartItem_OptionalValue_OptionalValueID",
                table: "CartItem",
                column: "OptionalValueID",
                principalTable: "OptionalValue",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CartItem_OptionalValue_OptionalValueID",
                table: "CartItem");

            migrationBuilder.DropIndex(
                name: "IX_CartItem_CartID_ProductVariantID_OptionalValueID",
                table: "CartItem");

            migrationBuilder.DropIndex(
                name: "IX_CartItem_OptionalValueID",
                table: "CartItem");

            migrationBuilder.DropColumn(
                name: "OptionalValueID",
                table: "CartItem");

            migrationBuilder.CreateIndex(
                name: "IX_CartItem_CartID_ProductVariantID",
                table: "CartItem",
                columns: new[] { "CartID", "ProductVariantID" },
                unique: true);
        }
    }
}
