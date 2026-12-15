using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ChinhSuaBangCart_CartItem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CartItem_CartItem_ParentItemID",
                table: "CartItem");

            migrationBuilder.DropIndex(
                name: "IX_CartItem_ParentItemID",
                table: "CartItem");

            migrationBuilder.DropIndex(
                name: "IX_CartItem_ProductVariantID",
                table: "CartItem");

            migrationBuilder.DropIndex(
                name: "IX_CartItem_SKU",
                table: "CartItem");

            migrationBuilder.DropColumn(
                name: "ItemType",
                table: "CartItem");

            migrationBuilder.DropColumn(
                name: "ParentItemID",
                table: "CartItem");

            migrationBuilder.DropColumn(
                name: "PerItemLimit",
                table: "CartItem");

            migrationBuilder.DropColumn(
                name: "ProductID",
                table: "CartItem");

            migrationBuilder.DropColumn(
                name: "SKU",
                table: "CartItem");

            migrationBuilder.AlterColumn<int>(
                name: "ProductVariantID",
                table: "CartItem",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_CartItem_ProductVariantID",
                table: "CartItem",
                column: "ProductVariantID",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Cart_Account_UserID",
                table: "Cart",
                column: "UserID",
                principalTable: "Account",
                principalColumn: "IDAccount",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CartItem_ProductVariant_ProductVariantID",
                table: "CartItem",
                column: "ProductVariantID",
                principalTable: "ProductVariant",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Cart_Account_UserID",
                table: "Cart");

            migrationBuilder.DropForeignKey(
                name: "FK_CartItem_ProductVariant_ProductVariantID",
                table: "CartItem");

            migrationBuilder.DropIndex(
                name: "IX_CartItem_ProductVariantID",
                table: "CartItem");

            migrationBuilder.AlterColumn<int>(
                name: "ProductVariantID",
                table: "CartItem",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<int>(
                name: "ItemType",
                table: "CartItem",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "ParentItemID",
                table: "CartItem",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "PerItemLimit",
                table: "CartItem",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ProductID",
                table: "CartItem",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SKU",
                table: "CartItem",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_CartItem_ParentItemID",
                table: "CartItem",
                column: "ParentItemID");

            migrationBuilder.CreateIndex(
                name: "IX_CartItem_ProductVariantID",
                table: "CartItem",
                column: "ProductVariantID");

            migrationBuilder.CreateIndex(
                name: "IX_CartItem_SKU",
                table: "CartItem",
                column: "SKU");

            migrationBuilder.AddForeignKey(
                name: "FK_CartItem_CartItem_ParentItemID",
                table: "CartItem",
                column: "ParentItemID",
                principalTable: "CartItem",
                principalColumn: "ID");
        }
    }
}
