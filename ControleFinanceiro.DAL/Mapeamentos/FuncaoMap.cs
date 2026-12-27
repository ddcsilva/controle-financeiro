using ControleFinanceiro.BLL.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ControleFinanceiro.DAL.Mapeamentos
{
    public class FuncaoMap : IEntityTypeConfiguration<Funcao>
    {
        public void Configure(EntityTypeBuilder<Funcao> builder)
        {
            builder.Property(f => f.Id).ValueGeneratedOnAdd();
            builder.Property(f => f.Descricao).IsRequired().HasMaxLength(50);

            // Preserve os identificadores da migração original em cada criação do modelo.
            builder.HasData(
                new Funcao
                {
                    Id = "3edb4b13-dc12-488c-8b5a-0199cfc4fb24",
                    ConcurrencyStamp = "07e4e7ed-5822-4d73-92eb-e828b4e86467",
                    Name = "Administrador",
                    NormalizedName = "ADMINISTRADOR",
                    Descricao = "Administrador do sistema"
                },


                new Funcao
                {
                    Id = "2ea76483-3ff8-4389-9208-dbb28a693c00",
                    ConcurrencyStamp = "eb46d64c-5684-432d-a6fd-30d331b91848",
                    Name = "Usuario",
                    NormalizedName = "USUARIO",
                    Descricao = "Usuário do sistema"
                });

            builder.ToTable("Funcoes");
        }
    }
}
