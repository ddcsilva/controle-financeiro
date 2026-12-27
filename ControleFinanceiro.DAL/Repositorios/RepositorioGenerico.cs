using ControleFinanceiro.DAL.Interfaces;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.DAL.Repositorios
{
    public class RepositorioGenerico<TEntity> : IRepositorioGenerico<TEntity> where TEntity : class
    {
        private readonly Contexto _contexto;

        public RepositorioGenerico(Contexto contexto)
        {
            _contexto = contexto;
        }

        public async Task Atualizar(TEntity entity)
        {
            var registro = _contexto.Set<TEntity>().Update(entity);
            registro.State = EntityState.Modified;
            await _contexto.SaveChangesAsync();
        }

        public async Task Excluir(string id)
        {
            var entity = await PegarPeloId(id);
            _contexto.Set<TEntity>().Remove(entity);
            await _contexto.SaveChangesAsync();
        }

        public async Task Excluir(int id)
        {
            var entity = await PegarPeloId(id);
            _contexto.Set<TEntity>().Remove(entity);
            await _contexto.SaveChangesAsync();
        }

        public async Task Excluir(TEntity entity)
        {
            _contexto.Set<TEntity>().Remove(entity);
            await _contexto.SaveChangesAsync();
        }

        public async Task Inserir(TEntity entity)
        {
            await _contexto.AddAsync(entity);
            await _contexto.SaveChangesAsync();
        }

        public async Task Inserir(List<TEntity> entity)
        {
            await _contexto.AddRangeAsync(entity);
            await _contexto.SaveChangesAsync();
        }

        public async Task<TEntity> PegarPeloId(int id)
        {
            var entity = await _contexto.Set<TEntity>().FindAsync(id);
            return entity;
        }

        public async Task<TEntity> PegarPeloId(string id)
        {
            var entity = await _contexto.Set<TEntity>().FindAsync(id);
            return entity;;
        }

        public IQueryable<TEntity> PegarTodos()
        {
            return _contexto.Set<TEntity>();
        }
    }
}
