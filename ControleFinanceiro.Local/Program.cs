using ControleFinanceiro.API;
using ControleFinanceiro.API.Extensions;
using ControleFinanceiro.API.Validacoes;
using ControleFinanceiro.BLL.Models;
using ControleFinanceiro.DAL;
using ControleFinanceiro.DAL.Interfaces;
using ControleFinanceiro.DAL.Repositorios;
using FluentValidation;
using FluentValidation.AspNetCore;
using ControleFinanceiro.API.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    WebRootPath = "../ControleFinanceiro-UI/dist/ControleFinanceiro-UI"
});
var porta = builder.Configuration.GetValue("CONTROLE_PORTA", 5268);
builder.WebHost.UseUrls($"http://127.0.0.1:{porta}");
builder.Configuration["AllowedHosts"] = "127.0.0.1;localhost";
builder.Logging.AddFilter("Microsoft", LogLevel.Warning);
builder.Logging.AddFilter("Microsoft.Hosting.Lifetime", LogLevel.Information);

var dataDir = Directory.CreateDirectory(Path.Combine(builder.Environment.ContentRootPath, "../.local"));
// Mantenha as sessões válidas após reiniciar a aplicação local.
var keyFile = Path.Combine(dataDir.FullName, "jwt.key");
if (!File.Exists(keyFile))
    File.WriteAllText(keyFile, Convert.ToBase64String(System.Security.Cryptography.RandomNumberGenerator.GetBytes(32)));
Settings.ChaveSecreta = File.ReadAllText(keyFile);

var services = builder.Services;
services.AddDbContext<Contexto>(options => options.UseSqlite(
    new Microsoft.Data.Sqlite.SqliteConnectionStringBuilder
    {
        DataSource = Path.Combine(dataDir.FullName, "GerenciadorFinanceiro.db")
    }.ToString()));
services.AddIdentity<Usuario, Funcao>().AddEntityFrameworkStores<Contexto>();
services.ConfigurarSenhaUsuario();
services.ConfigurarTokens();

services.AddScoped<ICartaoRepositorio, CartaoRepositorio>();
services.AddScoped<ICategoriaRepositorio, CategoriaRepositorio>();
services.AddScoped<IDespesaRepositorio, DespesaRepositorio>();
services.AddScoped<ITipoRepositorio, TipoRepositorio>();
services.AddScoped<IMesRepositorio, MesRepositorio>();
services.AddScoped<IGanhosRepositorio, GanhoRepositorio>();
services.AddScoped<IFuncaoRepositorio, FuncaoRepositorio>();
services.AddScoped<IUsuarioRepositorio, UsuarioRepositorio>();
services.AddScoped<IGraficoRepositorio, GraficoRepositorio>();
services.AddValidatorsFromAssemblyContaining<GanhoValidator>();
services.AddFluentValidationAutoValidation();
services.AddControllers().AddNewtonsoftJson(options =>
    options.SerializerSettings.ReferenceLoopHandling = Newtonsoft.Json.ReferenceLoopHandling.Ignore);

var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<Contexto>();
    db.Database.EnsureCreated();
    // Atualiza também os bancos SQLite locais criados antes do isolamento por conta.
    using var transaction = db.Database.BeginTransaction();
    db.Database.ExecuteSqlRaw(@"
        CREATE UNIQUE INDEX IF NOT EXISTS IX_Cartoes_UsuarioId_Nome ON Cartoes (UsuarioId, Nome);
        CREATE UNIQUE INDEX IF NOT EXISTS IX_Cartoes_UsuarioId_Numero ON Cartoes (UsuarioId, Numero);
        DROP INDEX IF EXISTS IX_Cartoes_Nome;
        DROP INDEX IF EXISTS IX_Cartoes_Numero;");
    transaction.Commit();
}

app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers().RequireAuthorization();
app.MapFallbackToFile("index.html");
app.Run();
