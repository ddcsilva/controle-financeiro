import { HttpErrorResponse } from '@angular/common/http';
import { mensagensDeErro } from './erros';

describe('Erros dos formulários', () => {
  it('apresenta as mensagens de cada campo sem descartar erros de validação', () => {
    const resposta = new HttpErrorResponse({
      status: 400,
      error: { errors: { Nome: ['Nome inválido'], Email: ['E-mail inválido'] } },
    });
    expect(mensagensDeErro(resposta)).toEqual(['Nome inválido', 'E-mail inválido']);
  });

  it('não exibe detalhes internos quando a API falha', () => {
    const resposta = new HttpErrorResponse({ status: 500, error: 'Detalhes internos' });
    expect(mensagensDeErro(resposta)).toEqual([
      'Não foi possível concluir a operação. Tente novamente.',
    ]);
  });
});
