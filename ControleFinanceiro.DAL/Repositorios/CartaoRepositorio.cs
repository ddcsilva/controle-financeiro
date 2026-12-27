using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Data;
using System.Linq;
using System.Threading.Tasks;

namespace ControleFinanceiro.DAL.Repositorios
{
    public class CartaoRepositorio : RepositorioGenerico<Cartao>, ICartaoRepositorio
    {
        private readonly Contexto _contexto;
        public CartaoRepositorio(Contexto contexto) : base(contexto) => _contexto = contexto;

        public IQueryable<Cartao> PegarCartoesPeloUsuarioId(string usuarioId) =>
            _contexto.Cartoes.Where(c => c.UsuarioId == usuarioId);

        public IQueryable<Cartao> FiltrarCartoes(string usuarioId, string numeroCartao) =>
            PegarCartoesPeloUsuarioId(usuarioId).Where(c => c.Numero.Contains(numeroCartao));

        public Task<int> PegarQuantidadeCartoesPeloUsuarioId(string usuarioId) =>
            PegarCartoesPeloUsuarioId(usuarioId).CountAsync();

        public async Task<bool> ExcluirComDespesasProprias(Cartao cartao)
        {
            // A FK legada tem ON DELETE CASCADE. Não apagar registros inconsistentes de terceiros.
            using var transacao = await _contexto.Database.BeginTransactionAsync(IsolationLevel.Serializable);
            if (await _contexto.Despesas.AnyAsync(d => d.CartaoId == cartao.CartaoId && d.UsuarioId != cartao.UsuarioId))
                return false;

            await Excluir(cartao);
            await transacao.CommitAsync();
            return true;
        }
    }
}
