using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;

namespace ControleFinanceiro.DAL.Repositorios
{
    public class DespesaRepositorio : RepositorioGenerico<Despesa>, IDespesaRepositorio
    {
        private readonly Contexto _contexto;
        public DespesaRepositorio(Contexto contexto) : base(contexto) => _contexto = contexto;

        public IQueryable<Despesa> PegarDespesasPeloUsuarioId(string usuarioId) =>
            _contexto.Despesas.Where(d => d.UsuarioId == usuarioId && d.Cartao.UsuarioId == usuarioId)
                .Include(d => d.Cartao).Include(d => d.Mes).Include(d => d.Categoria);

        public IQueryable<Despesa> FiltrarDespesas(string usuarioId, string nomeCategoria) =>
            PegarDespesasPeloUsuarioId(usuarioId)
                .Where(d => d.Categoria.Nome.Contains(nomeCategoria) && d.Categoria.Tipo.Nome == "Despesa");

        public Task<double> PegarDespesaTotalPorUsuarioId(string usuarioId) =>
            PegarDespesasPeloUsuarioId(usuarioId).SumAsync(d => d.Valor);
    }
}
