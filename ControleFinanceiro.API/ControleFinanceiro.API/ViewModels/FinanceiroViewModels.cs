namespace ControleFinanceiro.API.ViewModels
{
    // O cliente antigo envia UsuarioId. Serve apenas para detectar divergências.
    // Nenhum objeto relacionado recebido no JSON é anexado ao contexto do EF.
    public class CartaoViewModel
    {
        public int CartaoId { get; set; }
        public string UsuarioId { get; set; }
        public string Nome { get; set; }
        public string Numero { get; set; }
        public string Bandeira { get; set; }
        public double Limite { get; set; }
    }

    public abstract class LancamentoViewModel
    {
        public string UsuarioId { get; set; }
        public string Descricao { get; set; }
        public int CategoriaId { get; set; }
        public double Valor { get; set; }
        public int Dia { get; set; }
        public int MesId { get; set; }
        public int Ano { get; set; }
    }

    public class GanhoViewModel : LancamentoViewModel
    {
        public int GanhoId { get; set; }
    }

    public class DespesaViewModel : LancamentoViewModel
    {
        public int DespesaId { get; set; }
        public int CartaoId { get; set; }
    }

    public class CategoriaViewModel
    {
        public int CategoriaId { get; set; }
        public string Nome { get; set; }
        public string Icone { get; set; }
        public int TipoId { get; set; }
    }
}
