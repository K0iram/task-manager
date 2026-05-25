using System;
using FunctionTodos.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

#nullable disable

namespace FunctionTodos.Api.Migrations;

[DbContext(typeof(TodosDbContext))]
[Migration("20260526000000_InitialCreate")]
partial class InitialCreate
{
    protected override void BuildTargetModel(ModelBuilder modelBuilder)
    {
        modelBuilder.HasAnnotation("ProductVersion", "8.0.23");

        modelBuilder.Entity("FunctionTodos.Api.Models.Todo", b =>
        {
            b.Property<int>("Id")
                .ValueGeneratedOnAdd()
                .HasColumnType("INTEGER");

            b.Property<DateTime>("CreatedAt")
                .HasColumnType("TEXT");

            b.Property<string>("Description")
                .HasMaxLength(1000)
                .HasColumnType("TEXT");

            b.Property<int?>("FolderId")
                .HasColumnType("INTEGER");

            b.Property<bool>("IsComplete")
                .HasColumnType("INTEGER");

            b.Property<string>("Title")
                .IsRequired()
                .HasMaxLength(200)
                .HasColumnType("TEXT");

            b.Property<DateTime?>("UpdatedAt")
                .HasColumnType("TEXT");

            b.Property<int>("UserId")
                .HasColumnType("INTEGER");

            b.HasKey("Id");
            b.HasIndex("FolderId");
            b.HasIndex("IsComplete");
            b.HasIndex("UserId");
            b.ToTable("Todos");
        });

        modelBuilder.Entity("FunctionTodos.Api.Models.TodoFolder", b =>
        {
            b.Property<int>("Id")
                .ValueGeneratedOnAdd()
                .HasColumnType("INTEGER");

            b.Property<DateTime>("CreatedAt")
                .HasColumnType("TEXT");

            b.Property<string>("Name")
                .IsRequired()
                .HasMaxLength(80)
                .HasColumnType("TEXT");

            b.Property<int>("UserId")
                .HasColumnType("INTEGER");

            b.HasKey("Id");
            b.HasIndex("UserId");
            b.HasIndex("UserId", "Name").IsUnique();
            b.ToTable("Folders");
        });

        modelBuilder.Entity("FunctionTodos.Api.Models.User", b =>
        {
            b.Property<int>("Id")
                .ValueGeneratedOnAdd()
                .HasColumnType("INTEGER");

            b.Property<DateTime>("CreatedAt")
                .HasColumnType("TEXT");

            b.Property<string>("Email")
                .IsRequired()
                .HasMaxLength(320)
                .HasColumnType("TEXT");

            b.Property<string>("Name")
                .IsRequired()
                .HasMaxLength(120)
                .HasColumnType("TEXT");

            b.Property<string>("PasswordHash")
                .IsRequired()
                .HasColumnType("TEXT");

            b.Property<string>("PasswordSalt")
                .IsRequired()
                .HasColumnType("TEXT");

            b.Property<string>("Username")
                .IsRequired()
                .HasMaxLength(40)
                .HasColumnType("TEXT");

            b.HasKey("Id");
            b.HasIndex("Email").IsUnique();
            b.HasIndex("Username").IsUnique();
            b.ToTable("Users");
        });

        modelBuilder.Entity("FunctionTodos.Api.Models.Todo", b =>
        {
            b.HasOne("FunctionTodos.Api.Models.TodoFolder", "Folder")
                .WithMany("Todos")
                .HasForeignKey("FolderId")
                .OnDelete(DeleteBehavior.SetNull);

            b.HasOne("FunctionTodos.Api.Models.User", "User")
                .WithMany("Todos")
                .HasForeignKey("UserId")
                .OnDelete(DeleteBehavior.Cascade)
                .IsRequired();

            b.Navigation("Folder");
            b.Navigation("User");
        });

        modelBuilder.Entity("FunctionTodos.Api.Models.TodoFolder", b =>
        {
            b.HasOne("FunctionTodos.Api.Models.User", "User")
                .WithMany("Folders")
                .HasForeignKey("UserId")
                .OnDelete(DeleteBehavior.Cascade)
                .IsRequired();

            b.Navigation("User");
        });

        modelBuilder.Entity("FunctionTodos.Api.Models.TodoFolder", b =>
        {
            b.Navigation("Todos");
        });

        modelBuilder.Entity("FunctionTodos.Api.Models.User", b =>
        {
            b.Navigation("Folders");
            b.Navigation("Todos");
        });
    }
}
