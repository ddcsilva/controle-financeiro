using ControleFinanceiro.API.Services;
using ControleFinanceiro.API.ViewModels;
using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.DAL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.IO;
using System.Threading.Tasks;

namespace ControleFinanceiro.API.Controllers
{
    public class UsuariosController : ContaControllerBase
    {
        private readonly IUsuarioRepositorio _usuarios;
        public UsuariosController(IUsuarioRepositorio usuarios) => _usuarios = usuarios;

        [HttpGet("{id}")]
        public async Task<IActionResult> GetUsuario(string id)
        {
            if (id != UsuarioId) return NotFound();
            var usuario = await _usuarios.PegarPeloId(UsuarioId);
            if (usuario == null) return NotFound();

            return Ok(new AtualizarUsuarioViewModel
            {
                Id = usuario.Id,
                UserName = usuario.UserName,
                Email = usuario.Email,
                CPF = usuario.CPF,
                Profissao = usuario.Profissao,
                Foto = usuario.Foto
            });
        }

        [HttpPost("SalvarFoto")]
        [RequestSizeLimit(3 * 1024 * 1024)]
        public async Task<IActionResult> SalvarFoto()
        {
            if (!Request.HasFormContentType) return BadRequest();
            var formulario = await Request.ReadFormAsync();
            var file = formulario.Files.GetFile("file");
            if (file == null || file.Length == 0 || file.Length > 2 * 1024 * 1024)
                return BadRequest("Escolha uma foto de até 2 MB.");

            using var stream = new MemoryStream();
            await file.CopyToAsync(stream);
            return Ok(new { foto = stream.ToArray() });
        }

        [AllowAnonymous]
        [HttpPost("RegistrarUsuario")]
        [RequestSizeLimit(3 * 1024 * 1024)]
        public async Task<IActionResult> RegistrarUsuario(RegistroViewModel model)
        {
            var usuario = new Usuario
            {
                UserName = model.NomeUsuario,
                Email = model.Email,
                CPF = model.CPF,
                Profissao = model.Profissao,
                Foto = model.Foto
            };

            string funcao;
            try
            {
                funcao = await _usuarios.CriarUsuario(usuario, model.Senha);
            }
            catch (DbUpdateException)
            {
                return DadosInvalidos();
            }

            if (funcao == null) return DadosInvalidos();
            return Sessao(usuario, funcao);
        }

        [AllowAnonymous]
        [HttpPost("LogarUsuario")]
        public async Task<IActionResult> LogarUsuario(LoginViewModel model)
        {
            var usuario = await _usuarios.Autenticar(model.Email, model.Senha);
            var funcao = usuario == null ? null : await _usuarios.PegarFuncao(usuario);
            if (string.IsNullOrEmpty(funcao)) return Unauthorized("Usuário ou senha inválidos.");
            return Sessao(usuario, funcao);
        }

        private CookieOptions OpcoesCookie() => new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Strict,
            Secure = Request.IsHttps || !Request.Host.Host.Equals("127.0.0.1"),
            Path = "/api"
        };

        private IActionResult Sessao(Usuario usuario, string funcao)
        {
            var token = TokenService.GerarToken(usuario, funcao);
            if (Request.Headers[TokenService.Cabecalho] == "login")
            {
                Response.Cookies.Append(TokenService.Cookie, token, OpcoesCookie());
                return Ok(new { emailUsuarioLogado = usuario.Email, usuarioId = usuario.Id, funcao });
            }

            // Compatibilidade com os clientes da API que usam Authorization: Bearer.
            return Ok(new { emailUsuarioLogado = usuario.Email, usuarioId = usuario.Id, tokenUsuarioLogado = token });
        }

        [HttpPost("Sair")]
        public IActionResult Sair()
        {
            Response.Cookies.Delete(TokenService.Cookie, OpcoesCookie());
            return NoContent();
        }

        [HttpGet("RetornarFotoUsuario/{usuarioId}")]
        public async Task<IActionResult> RetornarFotoUsuario(string usuarioId)
        {
            if (usuarioId != UsuarioId) return NotFound();
            var usuario = await _usuarios.PegarPeloId(UsuarioId);
            if (usuario == null) return NotFound();
            return Ok(new { imagem = usuario.Foto });
        }

        [HttpPut("AtualizarUsuario")]
        [RequestSizeLimit(3 * 1024 * 1024)]
        public async Task<IActionResult> AtualizarUsuario(AtualizarUsuarioViewModel model)
        {
            if (model.Id != UsuarioId) return NotFound();
            var usuario = await _usuarios.PegarPeloId(UsuarioId);
            if (usuario == null) return NotFound();
            usuario.UserName = model.UserName;
            usuario.Email = model.Email;
            usuario.CPF = model.CPF;
            usuario.Profissao = model.Profissao;
            usuario.Foto = model.Foto;
            try
            {
                if (!(await _usuarios.AtualizarUsuario(usuario)).Succeeded) return DadosInvalidos();
            }
            catch (DbUpdateException)
            {
                return DadosInvalidos();
            }

            return Ok(new { mensagem = "Usuário atualizado com sucesso" });
        }

        private IActionResult DadosInvalidos()
        {
            ModelState.AddModelError("Usuario", "Não foi possível salvar os dados do usuário.");
            return ValidationProblem(ModelState);
        }
    }
}
