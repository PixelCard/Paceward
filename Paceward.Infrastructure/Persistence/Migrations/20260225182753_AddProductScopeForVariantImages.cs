using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddProductScopeForVariantImages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<long>(
                name: "ProductId",
                table: "VariantImage",
                type: "bigint",
                nullable: true);

            migrationBuilder.Sql(
                """
                UPDATE vi
                SET vi.ProductId = pv.ProductId
                FROM VariantImage vi
                INNER JOIN ProductVariant pv ON pv.Id = vi.VariantId
                WHERE vi.ProductId IS NULL;
                """
            );

            migrationBuilder.Sql(
                """
                IF EXISTS (SELECT 1 FROM VariantImage WHERE ProductId IS NULL)
                BEGIN
                    THROW 51000, 'Backfill ProductId for VariantImage failed.', 1;
                END
                """
            );

            migrationBuilder.AlterColumn<long>(
                name: "ProductId",
                table: "VariantImage",
                type: "bigint",
                nullable: false,
                oldClrType: typeof(long),
                oldType: "bigint",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_VariantImage_ProductId",
                table: "VariantImage",
                column: "ProductId");

            migrationBuilder.AddForeignKey(
                name: "FK_VariantImage_Product_ProductId",
                table: "VariantImage",
                column: "ProductId",
                principalTable: "Product",
                principalColumn: "ProductID");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VariantImage_Product_ProductId",
                table: "VariantImage");

            migrationBuilder.DropIndex(
                name: "IX_VariantImage_ProductId",
                table: "VariantImage");

            migrationBuilder.DropColumn(
                name: "ProductId",
                table: "VariantImage");
        }
    }
}
