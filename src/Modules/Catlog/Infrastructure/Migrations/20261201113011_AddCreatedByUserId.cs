using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ELearning.src.Modules.Catlog.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddCreatedByUserId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "CreatedByUserId",
                schema: "catalog",
                table: "Sections",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CreatedByUserId",
                schema: "catalog",
                table: "LiveSessions",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CreatedByUserId",
                schema: "catalog",
                table: "Lessons",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CreatedByUserId",
                schema: "catalog",
                table: "Courses",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CreatedByUserId",
                schema: "catalog",
                table: "Categories",
                type: "uuid",
                nullable: true);

            migrationBuilder.Sql("""
                UPDATE catalog."Courses"
                SET "CreatedByUserId" = "InstructorId"
                WHERE "CreatedByUserId" IS NULL;

                UPDATE catalog."Sections" s
                SET "CreatedByUserId" = c."InstructorId"
                FROM catalog."Courses" c
                WHERE s."CourseId" = c."Id"
                  AND s."CreatedByUserId" IS NULL;

                UPDATE catalog."Lessons" l
                SET "CreatedByUserId" = c."InstructorId"
                FROM catalog."Sections" s
                JOIN catalog."Courses" c ON s."CourseId" = c."Id"
                WHERE l."SectionId" = s."Id"
                  AND l."CreatedByUserId" IS NULL;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CreatedByUserId",
                schema: "catalog",
                table: "Sections");

            migrationBuilder.DropColumn(
                name: "CreatedByUserId",
                schema: "catalog",
                table: "LiveSessions");

            migrationBuilder.DropColumn(
                name: "CreatedByUserId",
                schema: "catalog",
                table: "Lessons");

            migrationBuilder.DropColumn(
                name: "CreatedByUserId",
                schema: "catalog",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "CreatedByUserId",
                schema: "catalog",
                table: "Categories");
        }
    }
}
