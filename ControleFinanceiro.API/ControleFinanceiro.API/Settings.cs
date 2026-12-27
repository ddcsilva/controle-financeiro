using System;
using System.Security.Cryptography;

namespace ControleFinanceiro.API
{
    public static class Settings
    {
        public static string ChaveSecreta { get; set; } = GerarChave();

        private static string GerarChave()
        {
            var chave = new byte[32];
            RandomNumberGenerator.Fill(chave);
            return Convert.ToBase64String(chave);
        }
    }
}
