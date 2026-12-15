using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class RefactorProductQuestionsToChat : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ProductQuestionThreads",
                columns: table => new
                {
                    ProductQuestionThreadId = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProductId = table.Column<long>(type: "bigint", nullable: false),
                    CustomerId = table.Column<int>(type: "int", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    LastMessageAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProductQuestionThreads", x => x.ProductQuestionThreadId);
                    table.ForeignKey(
                        name: "FK_ProductQuestionThreads_Customer_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customer",
                        principalColumn: "IDCustomer",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ProductQuestionThreads_Product_ProductId",
                        column: x => x.ProductId,
                        principalTable: "Product",
                        principalColumn: "ProductID",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ProductQuestionMessages",
                columns: table => new
                {
                    ProductQuestionMessageId = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProductQuestionThreadId = table.Column<long>(type: "bigint", nullable: false),
                    SenderType = table.Column<int>(type: "int", nullable: false),
                    Content = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProductQuestionMessages", x => x.ProductQuestionMessageId);
                    table.ForeignKey(
                        name: "FK_ProductQuestionMessages_ProductQuestionThreads_ProductQuestionThreadId",
                        column: x => x.ProductQuestionThreadId,
                        principalTable: "ProductQuestionThreads",
                        principalColumn: "ProductQuestionThreadId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProductQuestionMessages_ProductQuestionThreadId",
                table: "ProductQuestionMessages",
                column: "ProductQuestionThreadId");

            migrationBuilder.CreateIndex(
                name: "IX_ProductQuestionThreads_CustomerId",
                table: "ProductQuestionThreads",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_ProductQuestionThreads_ProductId",
                table: "ProductQuestionThreads",
                column: "ProductId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ProductQuestionMessages");

            migrationBuilder.DropTable(
                name: "ProductQuestionThreads");
        }
    }
}
