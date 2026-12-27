import { Mensagem } from '../models/Respostas';
import { Despesa } from './../models/Despesa';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DespesasService {
  private http = inject(HttpClient);

  url = 'api/Despesas';

  PegarDespesasPeloUsuarioId(usuarioId: string): Observable<Despesa[]> {
    const apiUrl = `${this.url}/PegarDespesasPeloUsuarioId/${usuarioId}`;
    return this.http.get<Despesa[]>(apiUrl);
  }

  PegarDespesaPeloId(despesaId: number): Observable<Despesa> {
    const apiUrl = `${this.url}/${despesaId}`;
    return this.http.get<Despesa>(apiUrl);
  }

  NovaDespesa(despesa: Despesa): Observable<Mensagem> {
    return this.http.post<Mensagem>(this.url, despesa);
  }

  AtualizarDespesa(despesaId: number, despesa: Despesa): Observable<Mensagem> {
    const apiUrl = `${this.url}/${despesaId}`;
    return this.http.put<Mensagem>(apiUrl, despesa);
  }

  ExcluirDespesa(despesaId: number): Observable<Mensagem> {
    const apiUrl = `${this.url}/${despesaId}`;
    return this.http.delete<Mensagem>(apiUrl);
  }

  FiltrarDespesas(nomeCategoria: string): Observable<Despesa[]> {
    const apiUrl = `${this.url}/FiltrarDespesas/${nomeCategoria}`;
    return this.http.get<Despesa[]>(apiUrl);
  }
}
