using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddVoucherLoyaltyRedeem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CustomerVoucherId",
                table: "Order",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "AvailablePoint",
                table: "Customer",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "VoucherCampaign",
                columns: table => new
                {
                    VoucherCampaignId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    CodePrefix = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    DiscountType = table.Column<int>(type: "int", nullable: false),
                    DiscountValue = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    MinimumOrderAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    PointCost = table.Column<int>(type: "int", nullable: false, defaultValue: 0),
                    TotalQuantity = table.Column<int>(type: "int", nullable: false, defaultValue: 0),
                    RedeemedQuantity = table.Column<int>(type: "int", nullable: false, defaultValue: 0),
                    StartAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EndAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    MinimumRank = table.Column<int>(type: "int", nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VoucherCampaign", x => x.VoucherCampaignId);
                });

            migrationBuilder.CreateTable(
                name: "CustomerVoucher",
                columns: table => new
                {
                    CustomerVoucherId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    VoucherCampaignId = table.Column<int>(type: "int", nullable: false),
                    CustomerId = table.Column<int>(type: "int", nullable: false),
                    Code = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    RedeemedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ExpiredAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UsedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CustomerVoucher", x => x.CustomerVoucherId);
                    table.ForeignKey(
                        name: "FK_CustomerVoucher_Customer_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customer",
                        principalColumn: "IDCustomer",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CustomerVoucher_VoucherCampaign_VoucherCampaignId",
                        column: x => x.VoucherCampaignId,
                        principalTable: "VoucherCampaign",
                        principalColumn: "VoucherCampaignId",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "PointTransaction",
                columns: table => new
                {
                    PointTransactionId = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CustomerId = table.Column<int>(type: "int", nullable: false),
                    Type = table.Column<int>(type: "int", nullable: false),
                    DeltaPoint = table.Column<int>(type: "int", nullable: false),
                    BalanceAfter = table.Column<int>(type: "int", nullable: false),
                    Note = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    OrderId = table.Column<int>(type: "int", nullable: true),
                    CustomerVoucherId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PointTransaction", x => x.PointTransactionId);
                    table.ForeignKey(
                        name: "FK_PointTransaction_CustomerVoucher_CustomerVoucherId",
                        column: x => x.CustomerVoucherId,
                        principalTable: "CustomerVoucher",
                        principalColumn: "CustomerVoucherId",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_PointTransaction_Customer_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customer",
                        principalColumn: "IDCustomer",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_PointTransaction_Order_OrderId",
                        column: x => x.OrderId,
                        principalTable: "Order",
                        principalColumn: "OrderID",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Order_CustomerVoucherId",
                table: "Order",
                column: "CustomerVoucherId");

            migrationBuilder.CreateIndex(
                name: "IX_CustomerVoucher_Code",
                table: "CustomerVoucher",
                column: "Code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CustomerVoucher_CustomerId_Status",
                table: "CustomerVoucher",
                columns: new[] { "CustomerId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_CustomerVoucher_VoucherCampaignId",
                table: "CustomerVoucher",
                column: "VoucherCampaignId");

            migrationBuilder.CreateIndex(
                name: "IX_PointTransaction_CustomerId_CreatedAtUtc",
                table: "PointTransaction",
                columns: new[] { "CustomerId", "CreatedAtUtc" });

            migrationBuilder.CreateIndex(
                name: "IX_PointTransaction_CustomerVoucherId",
                table: "PointTransaction",
                column: "CustomerVoucherId");

            migrationBuilder.CreateIndex(
                name: "IX_PointTransaction_OrderId",
                table: "PointTransaction",
                column: "OrderId");

            migrationBuilder.CreateIndex(
                name: "IX_VoucherCampaign_CodePrefix",
                table: "VoucherCampaign",
                column: "CodePrefix");

            migrationBuilder.CreateIndex(
                name: "IX_VoucherCampaign_Name",
                table: "VoucherCampaign",
                column: "Name");

            migrationBuilder.AddForeignKey(
                name: "FK_Order_CustomerVoucher_CustomerVoucherId",
                table: "Order",
                column: "CustomerVoucherId",
                principalTable: "CustomerVoucher",
                principalColumn: "CustomerVoucherId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Order_CustomerVoucher_CustomerVoucherId",
                table: "Order");

            migrationBuilder.DropTable(
                name: "PointTransaction");

            migrationBuilder.DropTable(
                name: "CustomerVoucher");

            migrationBuilder.DropTable(
                name: "VoucherCampaign");

            migrationBuilder.DropIndex(
                name: "IX_Order_CustomerVoucherId",
                table: "Order");

            migrationBuilder.DropColumn(
                name: "CustomerVoucherId",
                table: "Order");

            migrationBuilder.DropColumn(
                name: "AvailablePoint",
                table: "Customer");
        }
    }
}
