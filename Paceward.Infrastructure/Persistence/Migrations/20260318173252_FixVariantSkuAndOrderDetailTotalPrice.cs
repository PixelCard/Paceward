using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class FixVariantSkuAndOrderDetailTotalPrice : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<decimal>(
                name: "TotalPrice",
                table: "OrderDetails",
                type: "decimal(18,2)",
                nullable: false,
                computedColumnSql: "([UnitPrice] - [Discount]) * [Quantity]",
                stored: true,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)",
                oldComputedColumnSql: "[UnitPrice] - [Discount] * [Quantity]",
                oldStored: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProductVariant_ProductId_SKU",
                table: "ProductVariant",
                columns: new[] { "ProductId", "SKU" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ProductVariant_ProductId_SKU",
                table: "ProductVariant");

            migrationBuilder.AlterColumn<decimal>(
                name: "TotalPrice",
                table: "OrderDetails",
                type: "decimal(18,2)",
                nullable: false,
                computedColumnSql: "[UnitPrice] - [Discount] * [Quantity]",
                stored: true,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)",
                oldComputedColumnSql: "([UnitPrice] - [Discount]) * [Quantity]",
                oldStored: true);
        }
    }
}
