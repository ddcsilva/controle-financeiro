using ControleFinanceiro.API.ViewModels;
using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;

namespace ControleFinanceiro.API.Controllers
{
    public class DespesasController : ContaControllerBase
    {
        private readonly IDespesaRepositorio _repositorio;
        private readonly ICartaoRepositorio _cartoes;

        public DespesasController(IDespesaRepositorio repositorio, ICartaoRepositorio cartoes)
        {
            _repositorio = repositorio;
            _cartoes = cartoes;
        }

        private IQueryable<Despesa> MeusRegistros => _repositorio.PegarDespesasPeloUsuarioId(UsuarioId);

        [HttpGet("PegarDespesasPeloUsuarioId/{usuarioId}")]
        public async Task<IActionResult> PegarDespesasPeloUsuarioId(string usuarioId)
        {
            if (usuarioId != UsuarioId) return NotFound();
            return Ok(await MeusRegistros.AsNoTracking().ToListAsync());
        }

        [HttpGet("FiltrarDespesas/{nomeCategoria}")]
        public async Task<IActionResult> FiltrarDespesas(string nomeCategoria) =>
            Ok(await _repositorio.FiltrarDespesas(UsuarioId, nomeCategoria).AsNoTracking().ToListAsync());

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetDespesa(int id)
        {
            var registro = await MeusRegistros.AsNoTracking().SingleOrDefaultAsync(x => x.DespesaId == id);
            if (registro == null) return NotFound();
            return Ok(registro);
        }

        [HttpPost]
        public async Task<IActionResult> PostDespesa(DespesaViewModel model)
        {
            if (model.UsuarioId != null && model.UsuarioId != UsuarioId) return Forbid();
            if (model.DespesaId != 0) return BadRequest();

            if (!await _cartoes.PegarCartoesPeloUsuarioId(UsuarioId).AnyAsync(c => c.CartaoId == model.CartaoId))
                return NotFound();

            var registro = new Despesa { UsuarioId = UsuarioId };
            Aplicar(model, registro);
            await _repositorio.Inserir(registro);
            return Ok(new { mensagem = "Despesa cadastrada com sucesso" });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutDespesa(int id, DespesaViewModel model)
        {
            if (id != model.DespesaId) return BadRequest();
            var registro = await MeusRegistros.SingleOrDefaultAsync(x => x.DespesaId == id);
            if (registro == null) return NotFound();
            if (model.UsuarioId != null && model.UsuarioId != UsuarioId) return Forbid();

            if (!await _cartoes.PegarCartoesPeloUsuarioId(UsuarioId).AnyAsync(c => c.CartaoId == model.CartaoId))
                return NotFound();

            Aplicar(model, registro);
            await _repositorio.Atualizar(registro);
            return Ok(new { mensagem = "Despesa atualizada com sucesso" });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteDespesa(int id)
        {
            var registro = await MeusRegistros.SingleOrDefaultAsync(x => x.DespesaId == id);
            if (registro == null) return NotFound();

            await _repositorio.Excluir(registro);
            return Ok(new { mensagem = "Despesa excluída com sucesso" });
        }

        private static void Aplicar(DespesaViewModel model, Despesa registro)
        {
            registro.Descricao = model.Descricao;
            registro.CategoriaId = model.CategoriaId;
            registro.Valor = model.Valor;
            registro.Dia = model.Dia;
            registro.MesId = model.MesId;
            registro.Ano = model.Ano;
            registro.CartaoId = model.CartaoId;
        }
    }
}
