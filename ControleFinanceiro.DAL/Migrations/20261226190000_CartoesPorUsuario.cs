using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.DAL.Migrations
{
    [DbContext(typeof(Contexto))]
    [Migration("20261226190000_CartoesPorUsuario")]
    public class CartoesPorUsuario : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            foreach (var campo in new[] { "Nome", "Numero" })
            {
                migrationBuilder.CreateIndex($"IX_Cartoes_UsuarioId_{campo}", "Cartoes",
                    new[] { "UsuarioId", campo }, unique: true);
                migrationBuilder.DropIndex($"IX_Cartoes_{campo}", "Cartoes");
            }
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            foreach (var campo in new[] { "Nome", "Numero" })
            {
                migrationBuilder.CreateIndex($"IX_Cartoes_{campo}", "Cartoes", campo, unique: true);
                migrationBuilder.DropIndex($"IX_Cartoes_UsuarioId_{campo}", "Cartoes");
            }
        }
    }
}
