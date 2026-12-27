using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;

namespace ControleFinanceiro.DAL.Repositorios
{
    public class GanhoRepositorio : RepositorioGenerico<Ganho>, IGanhosRepositorio
    {
        private readonly Contexto _contexto;
        public GanhoRepositorio(Contexto contexto) : base(contexto) => _contexto = contexto;

        public IQueryable<Ganho> PegarGanhosPeloUsuarioId(string usuarioId) =>
            _contexto.Ganhos.Where(g => g.UsuarioId == usuarioId)
                .Include(g => g.Mes).Include(g => g.Categoria);

        public IQueryable<Ganho> FiltrarGanhos(string usuarioId, string nomeCategoria) =>
            PegarGanhosPeloUsuarioId(usuarioId)
                .Where(g => g.Categoria.Nome.Contains(nomeCategoria) && g.Categoria.Tipo.Nome == "Ganho");

        public Task<double> PegarGanhoTotalPeloUsuarioId(string usuarioId) =>
            PegarGanhosPeloUsuarioId(usuarioId).SumAsync(g => g.Valor);
    }
}
