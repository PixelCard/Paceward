using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class LinkVariantImageToOptionalValue : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "OptionalValueId",
                table: "VariantImage",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_VariantImage_OptionalValueId",
                table: "VariantImage",
                column: "OptionalValueId");

            migrationBuilder.AddForeignKey(
                name: "FK_VariantImage_OptionalValue_OptionalValueId",
                table: "VariantImage",
                column: "OptionalValueId",
                principalTable: "OptionalValue",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VariantImage_OptionalValue_OptionalValueId",
                table: "VariantImage");

            migrationBuilder.DropIndex(
                name: "IX_VariantImage_OptionalValueId",
                table: "VariantImage");

            migrationBuilder.DropColumn(
                name: "OptionalValueId",
                table: "VariantImage");
        }
    }
}
