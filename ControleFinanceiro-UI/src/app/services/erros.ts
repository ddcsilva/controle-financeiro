import { HttpErrorResponse } from '@angular/common/http';

export function mensagensDeErro({ status, error }: HttpErrorResponse): string[] {
  if (status >= 400 && status < 500) {
    if (typeof error === 'string' && error.trim()) return [error];
    const mensagens = Object.values(error?.errors ?? {})
      .flat()
      .filter((mensagem): mensagem is string => typeof mensagem === 'string');
    if (mensagens.length) return mensagens;
  }
  return ['Não foi possível concluir a operação. Tente novamente.'];
}
