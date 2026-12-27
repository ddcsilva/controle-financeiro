import { Mensagem } from '../models/Respostas';
import { Cartao } from './../models/Cartao';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CartoesService {
  private http = inject(HttpClient);

  url = 'api/Cartoes';

  PegarCartaoPeloId(cartaoId: number): Observable<Cartao> {
    const apiUrl = `${this.url}/${cartaoId}`;
    return this.http.get<Cartao>(apiUrl);
  }

  PegarCartoesPeloUsuarioId(usuarioId: string): Observable<Cartao[]> {
    const apiUrl = `${this.url}/PegarCartoesPeloUsuarioId/${usuarioId}`;
    return this.http.get<Cartao[]>(apiUrl);
  }

  NovoCartao(cartao: Cartao): Observable<Mensagem> {
    return this.http.post<Mensagem>(this.url, cartao);
  }

  AtualizarCartao(cartaoId: number, cartao: Cartao): Observable<Mensagem> {
    const apiUrl = `${this.url}/${cartaoId}`;
    return this.http.put<Mensagem>(apiUrl, cartao);
  }

  ExcluirCartao(cartaoId: number): Observable<Mensagem> {
    const apiUrl = `${this.url}/${cartaoId}`;
    return this.http.delete<Mensagem>(apiUrl);
  }

  FiltrarCartoes(numeroCartao: string): Observable<Cartao[]> {
    const apiUrl = `${this.url}/FiltrarCartoes/${numeroCartao}`;
    return this.http.get<Cartao[]>(apiUrl);
  }
}
