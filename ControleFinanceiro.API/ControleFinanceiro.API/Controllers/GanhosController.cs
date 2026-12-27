using ControleFinanceiro.API.ViewModels;
using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;

namespace ControleFinanceiro.API.Controllers
{
    public class GanhosController : ContaControllerBase
    {
        private readonly IGanhosRepositorio _repositorio;

        public GanhosController(IGanhosRepositorio repositorio)
        {
            _repositorio = repositorio;
        }

        private IQueryable<Ganho> MeusRegistros => _repositorio.PegarGanhosPeloUsuarioId(UsuarioId);

        [HttpGet("PegarGanhosPeloUsuarioId/{usuarioId}")]
        public async Task<IActionResult> PegarGanhosPeloUsuarioId(string usuarioId)
        {
            if (usuarioId != UsuarioId) return NotFound();
            return Ok(await MeusRegistros.AsNoTracking().ToListAsync());
        }

        [HttpGet("FiltrarGanhos/{nomeCategoria}")]
        public async Task<IActionResult> FiltrarGanhos(string nomeCategoria) =>
            Ok(await _repositorio.FiltrarGanhos(UsuarioId, nomeCategoria).AsNoTracking().ToListAsync());

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetGanho(int id)
        {
            var registro = await MeusRegistros.AsNoTracking().SingleOrDefaultAsync(x => x.GanhoId == id);
            if (registro == null) return NotFound();
            return Ok(registro);
        }

        [HttpPost]
        public async Task<IActionResult> PostGanho(GanhoViewModel model)
        {
            if (model.UsuarioId != null && model.UsuarioId != UsuarioId) return Forbid();
            if (model.GanhoId != 0) return BadRequest();

            var registro = new Ganho { UsuarioId = UsuarioId };
            Aplicar(model, registro);
            await _repositorio.Inserir(registro);
            return Ok(new { mensagem = "Ganho cadastrado com sucesso" });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutGanho(int id, GanhoViewModel model)
        {
            if (id != model.GanhoId) return BadRequest();
            var registro = await MeusRegistros.SingleOrDefaultAsync(x => x.GanhoId == id);
            if (registro == null) return NotFound();
            if (model.UsuarioId != null && model.UsuarioId != UsuarioId) return Forbid();

            Aplicar(model, registro);
            await _repositorio.Atualizar(registro);
            return Ok(new { mensagem = "Ganho atualizado com sucesso" });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteGanho(int id)
        {
            var registro = await MeusRegistros.SingleOrDefaultAsync(x => x.GanhoId == id);
            if (registro == null) return NotFound();

            await _repositorio.Excluir(registro);
            return Ok(new { mensagem = "Ganho excluído com sucesso" });
        }

        private static void Aplicar(GanhoViewModel model, Ganho registro)
        {
            registro.Descricao = model.Descricao;
            registro.CategoriaId = model.CategoriaId;
            registro.Valor = model.Valor;
            registro.Dia = model.Dia;
            registro.MesId = model.MesId;
            registro.Ano = model.Ano;
        }
    }
}
