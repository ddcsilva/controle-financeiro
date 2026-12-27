using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace ControleFinanceiro.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public abstract class ContaControllerBase : ControllerBase
    {
        protected string UsuarioId => User.FindFirstValue(ClaimTypes.NameIdentifier);
    }
}
