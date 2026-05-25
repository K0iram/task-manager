using FunctionTodos.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace FunctionTodos.Api.Data;

public sealed class TodosDbContext(DbContextOptions<TodosDbContext> options) : DbContext(options)
{
    public DbSet<Todo> Todos => Set<Todo>();
    public DbSet<User> Users => Set<User>();
    public DbSet<TodoFolder> Folders => Set<TodoFolder>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.Property(user => user.Name).HasMaxLength(120);
            entity.Property(user => user.Username).HasMaxLength(40);
            entity.Property(user => user.Email).HasMaxLength(320);
            entity.HasIndex(user => user.Email).IsUnique();
            entity.HasIndex(user => user.Username).IsUnique();
        });

        modelBuilder.Entity<TodoFolder>(entity =>
        {
            entity.Property(folder => folder.Name).HasMaxLength(80);
            entity.HasIndex(folder => new { folder.UserId, folder.Name }).IsUnique();
            entity.HasOne(folder => folder.User)
                .WithMany(user => user.Folders)
                .HasForeignKey(folder => folder.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Todo>(entity =>
        {
            entity.Property(todo => todo.Title).HasMaxLength(200);
            entity.Property(todo => todo.Description).HasMaxLength(1000);
            entity.HasIndex(todo => todo.UserId);
            entity.HasIndex(todo => todo.FolderId);
            entity.HasIndex(todo => todo.IsComplete);
            entity.HasOne(todo => todo.User)
                .WithMany(user => user.Todos)
                .HasForeignKey(todo => todo.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(todo => todo.Folder)
                .WithMany(folder => folder.Todos)
                .HasForeignKey(todo => todo.FolderId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
