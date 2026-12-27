using ControleFinanceiro.BLL.Models;
using Microsoft.AspNetCore.Identity;
using System.Threading.Tasks;

namespace ControleFinanceiro.DAL.Interfaces
{
    public interface IUsuarioRepositorio : IRepositorioGenerico<Usuario>
    {
        Task<string> CriarUsuario(Usuario usuario, string senha);
        Task<Usuario> Autenticar(string email, string senha);
        Task<string> PegarFuncao(Usuario usuario);
        Task<IdentityResult> AtualizarUsuario(Usuario usuario);
    }
}
