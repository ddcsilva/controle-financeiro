using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ControleFinanceiro.DAL.Repositorios
{
    public class CategoriaRepositorio : RepositorioGenerico<Categoria>, ICategoriaRepositorio
    {
        private readonly Contexto _contexto;

        public CategoriaRepositorio(Contexto contexto) : base(contexto)
        {
            _contexto = contexto;
        }

        public async Task<bool> ExcluirSeLivre(Categoria categoria)
        {
            // Categorias são globais. Uma exclusão em cascata afetaria os lançamentos de outras contas.
            using var transacao = await _contexto.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
            if (await _contexto.Despesas.AnyAsync(d => d.CategoriaId == categoria.CategoriaId) ||
                await _contexto.Ganhos.AnyAsync(g => g.CategoriaId == categoria.CategoriaId))
                return false;

            await Excluir(categoria);
            await transacao.CommitAsync();
            return true;
        }

        public new IQueryable<Categoria> PegarTodos()
        {
            return _contexto.Categorias.Include(c => c.Tipo);
        }

        public new async Task<Categoria> PegarPeloId(int id)
        {
            var entity = await _contexto.Categorias.Include(c => c.Tipo).FirstOrDefaultAsync(c => c.CategoriaId == id);
            return entity;
        }

        public IQueryable<Categoria> FiltrarCategorias(string nomeCategoria)
        {
            var entity = _contexto.Categorias.Include(c => c.Tipo).Where(c => c.Nome.Contains(nomeCategoria));
            return entity;
        }

        public IQueryable<Categoria> PegarCategoriasPeloTipo(string tipo)
        {
            return _contexto.Categorias.Include(c => c.Tipo).Where(c => c.Tipo.Nome == tipo);
        }
    }
}
