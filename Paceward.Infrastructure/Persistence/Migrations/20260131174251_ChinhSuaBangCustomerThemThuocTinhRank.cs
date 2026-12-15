using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ChinhSuaBangCustomerThemThuocTinhRank : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CustomerProperties");

            migrationBuilder.AddColumn<int>(
                name: "Rank",
                table: "Customer",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Rank",
                table: "Customer");

            migrationBuilder.CreateTable(
                name: "CustomerProperties",
                columns: table => new
                {
                    CustomerId = table.Column<int>(type: "int", nullable: false),
                    Rank = table.Column<int>(type: "int", nullable: false, defaultValue: 0)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CustomerProperties", x => x.CustomerId);
                    table.ForeignKey(
                        name: "FK_CustomerProperties_Customer_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customer",
                        principalColumn: "IDCustomer",
                        onDelete: ReferentialAction.Cascade);
                });
        }
    }
}
