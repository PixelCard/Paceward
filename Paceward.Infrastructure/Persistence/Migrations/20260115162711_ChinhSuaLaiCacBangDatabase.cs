using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ChinhSuaLaiCacBangDatabase : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_OptionalValue_OptionType_OptionTypeId",
                table: "OptionalValue");

            migrationBuilder.DropTable(
                name: "ProductOptionType");

            migrationBuilder.DropTable(
                name: "ProductProtection");

            migrationBuilder.DropTable(
                name: "OptionType");

            migrationBuilder.AddColumn<string>(
                name: "Path",
                table: "VariantImage",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Path",
                table: "VariantImage");

            migrationBuilder.CreateTable(
                name: "OptionType",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Code = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OptionType", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ProductProtection",
                columns: table => new
                {
                    ProtectionProductId = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProductId = table.Column<long>(type: "bigint", nullable: false),
                    DateBuy = table.Column<DateTime>(type: "datetime2", nullable: false),
                    DateEnd = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProductProtection", x => x.ProtectionProductId);
                    table.ForeignKey(
                        name: "FK_ProductProtection_Product_ProductId",
                        column: x => x.ProductId,
                        principalTable: "Product",
                        principalColumn: "ProductID",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ProductOptionType",
                columns: table => new
                {
                    ProductId = table.Column<long>(type: "bigint", nullable: false),
                    OptionTypeId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProductOptionType", x => new { x.ProductId, x.OptionTypeId });
                    table.ForeignKey(
                        name: "FK_ProductOptionType_OptionType_OptionTypeId",
                        column: x => x.OptionTypeId,
                        principalTable: "OptionType",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ProductOptionType_Product_ProductId",
                        column: x => x.ProductId,
                        principalTable: "Product",
                        principalColumn: "ProductID",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_OptionType_Code",
                table: "OptionType",
                column: "Code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProductOptionType_OptionTypeId",
                table: "ProductOptionType",
                column: "OptionTypeId");

            migrationBuilder.CreateIndex(
                name: "IX_ProductProtection_ProductId",
                table: "ProductProtection",
                column: "ProductId",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_OptionalValue_OptionType_OptionTypeId",
                table: "OptionalValue",
                column: "OptionTypeId",
                principalTable: "OptionType",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
