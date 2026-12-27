using ControleFinanceiro.BLL.Models;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace ControleFinanceiro.API.Services
{
    public static class TokenService
    {
        public const string Cookie = "ControleFinanceiro.Sessao";
        public const string Cabecalho = "X-Controle-Usuario";
        private const string Emissor = "ControleFinanceiro.API";
        private const string Destinatario = "ControleFinanceiro.UI";

        private static SymmetricSecurityKey Chave =>
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(Settings.ChaveSecreta));

        public static void ConfigurarTokens(this IServiceCollection services)
        {
            services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultForbidScheme = JwtBearerDefaults.AuthenticationScheme;
            }).AddJwtBearer(options =>
            {
                options.IncludeErrorDetails = false;
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = Chave,
                    ValidateIssuer = true,
                    ValidIssuer = Emissor,
                    ValidateAudience = true,
                    ValidAudience = Destinatario,
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.FromSeconds(30)
                };
                options.Events = new JwtBearerEvents
                {
                    // A SPA usa cookie HttpOnly. Exigir cabeçalho customizado impede o
                    // uso automático do cookie por formulários de outras origens.
                    OnMessageReceived = context =>
                    {
                        var request = context.Request;
                        if (!request.Headers.ContainsKey("Authorization") &&
                            request.Headers.ContainsKey(Cabecalho))
                            context.Token = request.Cookies[Cookie];
                        return Task.CompletedTask;
                    },
                    OnTokenValidated = context =>
                    {
                        var id = context.Principal.FindFirstValue(ClaimTypes.NameIdentifier);
                        if (string.IsNullOrWhiteSpace(id))
                            context.Fail("Token sem identificador de usuário.");
                        // Uma aba antiga não pode operar com a sessão aberta em outra conta.
                        if (context.Request.Headers.TryGetValue(Cabecalho, out var esperado) &&
                            esperado.ToString() != id)
                            context.Fail("Sessão alterada.");
                        return Task.CompletedTask;
                    }
                };
            });
        }

        public static string GerarToken(Usuario usuario, string funcaoUsuario)
        {
            var handler = new JwtSecurityTokenHandler();
            var token = handler.CreateToken(new SecurityTokenDescriptor
            {
                Issuer = Emissor,
                Audience = Destinatario,
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(JwtRegisteredClaimNames.Sub, usuario.Id),
                    new Claim(ClaimTypes.Name, usuario.UserName),
                    new Claim(ClaimTypes.Role, funcaoUsuario)
                }),
                Expires = DateTime.UtcNow.AddHours(2),
                SigningCredentials = new SigningCredentials(Chave, SecurityAlgorithms.HmacSha256Signature)
            });
            return handler.WriteToken(token);
        }
    }
}
