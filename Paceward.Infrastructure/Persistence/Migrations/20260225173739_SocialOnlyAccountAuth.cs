using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UrbanStep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SocialOnlyAccountAuth : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AccountLogins",
                columns: table => new
                {
                    LoginProvider = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false),
                    ProviderKey = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false),
                    IDAccount = table.Column<int>(type: "int", nullable: false),
                    LinkedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETDATE()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AccountLogins", x => new { x.LoginProvider, x.ProviderKey });
                    table.ForeignKey(
                        name: "FK_AccountLogins_Account_IDAccount",
                        column: x => x.IDAccount,
                        principalTable: "Account",
                        principalColumn: "IDAccount",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AccountLogins_IDAccount",
                table: "AccountLogins",
                column: "IDAccount");

            // Preserve linked social IDs before removing legacy flat columns.
            migrationBuilder.Sql("""
                INSERT INTO AccountLogins (LoginProvider, ProviderKey, IDAccount, LinkedAt)
                SELECT 'Google', GoogleId, IDAccount, GETDATE()
                FROM Account
                WHERE GoogleId IS NOT NULL
                  AND LTRIM(RTRIM(GoogleId)) <> ''
                  AND NOT EXISTS (
                      SELECT 1
                      FROM AccountLogins l
                      WHERE l.LoginProvider = 'Google'
                        AND l.ProviderKey = Account.GoogleId
                  );
                """);

            migrationBuilder.Sql("""
                INSERT INTO AccountLogins (LoginProvider, ProviderKey, IDAccount, LinkedAt)
                SELECT 'Facebook', FacebookId, IDAccount, GETDATE()
                FROM Account
                WHERE FacebookId IS NOT NULL
                  AND LTRIM(RTRIM(FacebookId)) <> ''
                  AND NOT EXISTS (
                      SELECT 1
                      FROM AccountLogins l
                      WHERE l.LoginProvider = 'Facebook'
                        AND l.ProviderKey = Account.FacebookId
                  );
                """);

            migrationBuilder.DropIndex(
                name: "IX_Account_FacebookId",
                table: "Account");

            migrationBuilder.DropIndex(
                name: "IX_Account_GoogleId",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "AuthProvider",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "FacebookId",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "GoogleId",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "Pass",
                table: "Account");

            migrationBuilder.DropColumn(
                name: "username",
                table: "Account");

            migrationBuilder.AlterColumn<string>(
                name: "LockReason",
                table: "Account",
                type: "nvarchar(255)",
                maxLength: 255,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(500)",
                oldMaxLength: 500,
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "IDRole",
                table: "Account",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AlterColumn<string>(
                name: "Email",
                table: "Account",
                type: "varchar(255)",
                maxLength: 255,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150,
                oldNullable: true);

            migrationBuilder.AlterColumn<DateTime>(
                name: "CreatedAt",
                table: "Account",
                type: "datetime2",
                nullable: false,
                defaultValueSql: "GETDATE()",
                oldClrType: typeof(DateTime),
                oldType: "datetime2");

            migrationBuilder.UpdateData(
                table: "PaymentMethod",
                keyColumn: "PaymentID",
                keyValue: 2,
                columns: new[] { "Code", "Name" },
                values: new object[] { "VNPAY", "VNPay" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "LockReason",
                table: "Account",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(255)",
                oldMaxLength: 255,
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "IDRole",
                table: "Account",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Email",
                table: "Account",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "varchar(255)",
                oldMaxLength: 255,
                oldNullable: true);

            migrationBuilder.AlterColumn<DateTime>(
                name: "CreatedAt",
                table: "Account",
                type: "datetime2",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "datetime2",
                oldDefaultValueSql: "GETDATE()");

            migrationBuilder.AddColumn<string>(
                name: "AuthProvider",
                table: "Account",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "Local");

            migrationBuilder.AddColumn<string>(
                name: "FacebookId",
                table: "Account",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "GoogleId",
                table: "Account",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Pass",
                table: "Account",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "username",
                table: "Account",
                type: "varchar(500)",
                maxLength: 500,
                nullable: true);

            // Restore social IDs from AccountLogins back into legacy columns.
            migrationBuilder.Sql("""
                UPDATE a
                SET GoogleId = l.ProviderKey
                FROM Account a
                OUTER APPLY (
                    SELECT TOP 1 ProviderKey
                    FROM AccountLogins
                    WHERE IDAccount = a.IDAccount AND LoginProvider = 'Google'
                    ORDER BY LinkedAt DESC
                ) l
                WHERE l.ProviderKey IS NOT NULL;
                """);

            migrationBuilder.Sql("""
                UPDATE a
                SET FacebookId = l.ProviderKey
                FROM Account a
                OUTER APPLY (
                    SELECT TOP 1 ProviderKey
                    FROM AccountLogins
                    WHERE IDAccount = a.IDAccount AND LoginProvider = 'Facebook'
                    ORDER BY LinkedAt DESC
                ) l
                WHERE l.ProviderKey IS NOT NULL;
                """);

            migrationBuilder.Sql("""
                UPDATE a
                SET AuthProvider =
                    CASE
                        WHEN a.GoogleId IS NOT NULL AND a.FacebookId IS NOT NULL THEN 'LocalandGoogle'
                        WHEN a.GoogleId IS NOT NULL THEN 'Google'
                        WHEN a.FacebookId IS NOT NULL THEN 'Facebook'
                        ELSE 'Local'
                    END
                FROM Account a;
                """);

            migrationBuilder.UpdateData(
                table: "PaymentMethod",
                keyColumn: "PaymentID",
                keyValue: 2,
                columns: new[] { "Code", "Name" },
                values: new object[] { "ZALOPAY", "ZaloPay" });

            migrationBuilder.CreateIndex(
                name: "IX_Account_FacebookId",
                table: "Account",
                column: "FacebookId",
                filter: "[FacebookId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Account_GoogleId",
                table: "Account",
                column: "GoogleId",
                filter: "[GoogleId] IS NOT NULL");

            migrationBuilder.DropTable(
                name: "AccountLogins");
        }
    }
}
