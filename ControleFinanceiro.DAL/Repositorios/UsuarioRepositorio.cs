using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Data;
using System.Linq;
using System.Threading.Tasks;

namespace ControleFinanceiro.DAL.Repositorios
{
    public class UsuarioRepositorio : RepositorioGenerico<Usuario>, IUsuarioRepositorio
    {
        private readonly Contexto _contexto;
        private readonly UserManager<Usuario> _usuarios;
        private readonly SignInManager<Usuario> _login;

        public UsuarioRepositorio(Contexto contexto, UserManager<Usuario> usuarios, SignInManager<Usuario> login)
            : base(contexto)
        {
            _contexto = contexto;
            _usuarios = usuarios;
            _login = login;
        }

        public async Task<string> CriarUsuario(Usuario usuario, string senha)
        {
            // A escolha do primeiro administrador e a atribuição da função são atômicas.
            using var transacao = await _contexto.Database.BeginTransactionAsync(IsolationLevel.Serializable);
            var funcao = await _contexto.Usuarios.AnyAsync() ? "Usuario" : "Administrador";
            if (!(await _usuarios.CreateAsync(usuario, senha)).Succeeded) return null;
            if (!(await _usuarios.AddToRoleAsync(usuario, funcao)).Succeeded) return null;
            await transacao.CommitAsync();
            return funcao;
        }

        public async Task<Usuario> Autenticar(string email, string senha)
        {
            var usuario = await _usuarios.FindByEmailAsync(email);
            if (usuario == null) return null;

            var resultado = await _login.CheckPasswordSignInAsync(usuario, senha, lockoutOnFailure: true);
            return resultado.Succeeded ? usuario : null;
        }

        public async Task<string> PegarFuncao(Usuario usuario) =>
            (await _usuarios.GetRolesAsync(usuario)).FirstOrDefault();

        public Task<IdentityResult> AtualizarUsuario(Usuario usuario) => _usuarios.UpdateAsync(usuario);
    }
}
