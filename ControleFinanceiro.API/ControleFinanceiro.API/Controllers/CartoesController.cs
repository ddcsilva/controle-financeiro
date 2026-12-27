using ControleFinanceiro.API.ViewModels;
using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;

namespace ControleFinanceiro.API.Controllers
{
    public class CartoesController : ContaControllerBase
    {
        private readonly ICartaoRepositorio _repositorio;

        public CartoesController(ICartaoRepositorio repositorio)
        {
            _repositorio = repositorio;
        }

        private IQueryable<Cartao> MeusRegistros => _repositorio.PegarCartoesPeloUsuarioId(UsuarioId);

        private Task<bool> Duplicado(CartaoViewModel model) =>
            MeusRegistros.AnyAsync(c => c.CartaoId != model.CartaoId &&
                (c.Nome == model.Nome || c.Numero == model.Numero));

        [HttpGet("PegarCartoesPeloUsuarioId/{usuarioId}")]
        public async Task<IActionResult> PegarCartoesPeloUsuarioId(string usuarioId)
        {
            if (usuarioId != UsuarioId) return NotFound();
            return Ok(await MeusRegistros.AsNoTracking().ToListAsync());
        }

        [HttpGet("FiltrarCartoes/{numeroCartao}")]
        public async Task<IActionResult> FiltrarCartoes(string numeroCartao) =>
            Ok(await _repositorio.FiltrarCartoes(UsuarioId, numeroCartao).AsNoTracking().ToListAsync());

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetCartao(int id)
        {
            var registro = await MeusRegistros.AsNoTracking().SingleOrDefaultAsync(x => x.CartaoId == id);
            if (registro == null) return NotFound();
            return Ok(registro);
        }

        [HttpPost]
        public async Task<IActionResult> PostCartao(CartaoViewModel model)
        {
            if (model.UsuarioId != null && model.UsuarioId != UsuarioId) return Forbid();
            if (model.CartaoId != 0) return BadRequest();

            var registro = new Cartao { UsuarioId = UsuarioId };
            Aplicar(model, registro);
            if (await Duplicado(model)) return Conflict("Cartão já cadastrado.");
            await _repositorio.Inserir(registro);
            return Ok(new { mensagem = "Cartão cadastrado com sucesso" });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutCartao(int id, CartaoViewModel model)
        {
            if (id != model.CartaoId) return BadRequest();
            var registro = await MeusRegistros.SingleOrDefaultAsync(x => x.CartaoId == id);
            if (registro == null) return NotFound();
            if (model.UsuarioId != null && model.UsuarioId != UsuarioId) return Forbid();

            Aplicar(model, registro);
            if (await Duplicado(model)) return Conflict("Cartão já cadastrado.");
            await _repositorio.Atualizar(registro);
            return Ok(new { mensagem = "Cartão atualizado com sucesso" });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteCartao(int id)
        {
            var registro = await MeusRegistros.SingleOrDefaultAsync(x => x.CartaoId == id);
            if (registro == null) return NotFound();

            if (!await _repositorio.ExcluirComDespesasProprias(registro))
                return Conflict("Não foi possível excluir o cartão.");
            return Ok(new { mensagem = "Cartão excluído com sucesso" });
        }

        private static void Aplicar(CartaoViewModel model, Cartao registro)
        {
            registro.Nome = model.Nome;
            registro.Numero = model.Numero;
            registro.Bandeira = model.Bandeira;
            registro.Limite = model.Limite;
        }
    }
}
