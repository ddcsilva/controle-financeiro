using System;
using System.Threading.Tasks;
using ControleFinanceiro.API.ViewModels;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace ControleFinanceiro.API.Controllers
{
    public class DashboardController : ContaControllerBase
    {
        private readonly ICartaoRepositorio _cartaoRepositorio;
        private readonly IGanhosRepositorio _ganhosRepositorio;
        private readonly IDespesaRepositorio _despesaRepositorio;
        private readonly IMesRepositorio _mesRepositorio;
        private readonly IGraficoRepositorio _graficoRepositorio;

        public DashboardController(ICartaoRepositorio cartaoRepositorio, IGanhosRepositorio ganhosRepositorio, IDespesaRepositorio despesaRepositorio, IMesRepositorio mesRepositorio, IGraficoRepositorio graficoRepositorio)
        {
            _cartaoRepositorio = cartaoRepositorio;
            _ganhosRepositorio = ganhosRepositorio;
            _despesaRepositorio = despesaRepositorio;
            _mesRepositorio = mesRepositorio;
            _graficoRepositorio = graficoRepositorio;
        }

        [HttpGet("PegarDadosCardsDashboard/{usuarioId}")]
        public async Task<ActionResult<DadosCardsDashboardViewModel>> PegarDadosCardsDashboard(string usuarioId)
        {
            if (usuarioId != UsuarioId) return NotFound();

            int qtdCartoes = await _cartaoRepositorio.PegarQuantidadeCartoesPeloUsuarioId(UsuarioId);
            double ganhoTotal = Math.Round(await _ganhosRepositorio.PegarGanhoTotalPeloUsuarioId(UsuarioId), 2);
            double despesaTotal = Math.Round(await _despesaRepositorio.PegarDespesaTotalPorUsuarioId(UsuarioId), 2);
            double saldo = Math.Round(ganhoTotal - despesaTotal, 2);

            DadosCardsDashboardViewModel model = new DadosCardsDashboardViewModel
            {
                QtdCartoes = qtdCartoes,
                GanhoTotal = ganhoTotal,
                DespesaTotal = despesaTotal,
                Saldo = saldo
            };

            return model;
        }

        [HttpGet("PegarDadosAnuaisPeloUsuarioId/{usuarioId}/{ano}")]
        public IActionResult PegarDadosAnuaisPeloUsuarioId(string usuarioId, int ano)
        {
            if (usuarioId != UsuarioId) return NotFound();

            return Ok(new
            {
                ganhos = _graficoRepositorio.PegarGanhosAnuaisPeloUsuarioId(UsuarioId, ano),
                despesas = _graficoRepositorio.PegarDespesasAnuaisPeloUsuarioId(UsuarioId, ano),
                meses = _mesRepositorio.PegarTodos()
            });
        }
    }
}
