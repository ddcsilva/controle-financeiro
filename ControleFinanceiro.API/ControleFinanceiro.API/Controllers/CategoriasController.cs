using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.API.ViewModels;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.AspNetCore.Authorization;

namespace ControleFinanceiro.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriasController : ControllerBase
    {
        private readonly ICategoriaRepositorio _categoriaRepositorio;

        public CategoriasController(ICategoriaRepositorio categoriaRepositorio)
        {
            _categoriaRepositorio = categoriaRepositorio;
        }

        [Authorize (Roles = "Administrador")]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Categoria>>> GetCategorias()
        {            
            return await _categoriaRepositorio.PegarTodos().ToListAsync();
        }

        [Authorize(Roles = "Administrador")]
        [HttpGet("{id}")]
        public async Task<ActionResult<Categoria>> GetCategoria(int id)
        {
            var categoria = await _categoriaRepositorio.PegarPeloId(id);

            if (categoria == null)
            {
                return NotFound();
            }

            return categoria;
        }

        [Authorize(Roles = "Administrador")]
        [HttpPut("{id}")]
        public async Task<IActionResult> PutCategoria(int id, CategoriaViewModel model)
        {
            if (id != model.CategoriaId) return BadRequest();
            var categoria = await _categoriaRepositorio.PegarPeloId(id);
            if (categoria == null) return NotFound();
            categoria.Nome = model.Nome;
            categoria.Icone = model.Icone;
            categoria.TipoId = model.TipoId;
            await _categoriaRepositorio.Atualizar(categoria);
            return Ok(new { mensagem = "Categoria atualizada com sucesso" });
        }

        [Authorize(Roles = "Administrador")]
        [HttpPost]
        public async Task<IActionResult> PostCategoria(CategoriaViewModel model)
        {
            if (model.CategoriaId != 0) return BadRequest();
            var categoria = new Categoria
            {
                Nome = model.Nome,
                Icone = model.Icone,
                TipoId = model.TipoId
            };
            await _categoriaRepositorio.Inserir(categoria);
            return Ok(new { mensagem = "Categoria cadastrada com sucesso" });
        }

        [Authorize(Roles = "Administrador")]
        [HttpDelete("{id}")]
        public async Task<ActionResult<Categoria>> DeleteCategoria(int id)
        {
            var categoria = await _categoriaRepositorio.PegarPeloId(id);
            if (categoria == null)
            {
                return NotFound();
            }

            if (!await _categoriaRepositorio.ExcluirSeLivre(categoria))
                return Conflict("A categoria está em uso.");

            return Ok(new
            {
                mensagem = $"Categoria {categoria.Nome} excluída com sucesso"
            });
        }

        [Authorize(Roles = "Administrador")]
        [HttpGet("FiltrarCategorias/{nomeCategoria}")]
        public async Task<ActionResult<IEnumerable<Categoria>>> FiltrarCategorias(string nomecategoria)
        {
            return await _categoriaRepositorio.FiltrarCategorias(nomecategoria).ToListAsync();
        }

        [Authorize]
        [HttpGet("FiltrarCategoriasDespesas")]
        public async Task<ActionResult<IEnumerable<Categoria>>> FiltrarCategoriasDespesas()
        {
            return await _categoriaRepositorio.PegarCategoriasPeloTipo("Despesa").ToListAsync();
        }

        [Authorize]
        [HttpGet("FiltrarCategoriasGanhos")]
        public async Task<ActionResult<IEnumerable<Categoria>>> FiltrarCategoriasGanhos()
        {
            return await _categoriaRepositorio.PegarCategoriasPeloTipo("Ganho").ToListAsync();
        }
    }
}
