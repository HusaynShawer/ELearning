using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.src.Modules.Enrollment.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddCreatedByUserId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "CreatedByUserId",
                schema: "enrollment",
                table: "LessonProgresses",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CreatedByUserId",
                schema: "enrollment",
                table: "Enrollments",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CreatedByUserId",
                schema: "enrollment",
                table: "Attendances",
                type: "uuid",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CreatedByUserId",
                schema: "enrollment",
                table: "LessonProgresses");

            migrationBuilder.DropColumn(
                name: "CreatedByUserId",
                schema: "enrollment",
                table: "Enrollments");

            migrationBuilder.DropColumn(
                name: "CreatedByUserId",
                schema: "enrollment",
                table: "Attendances");
        }
    }
}
