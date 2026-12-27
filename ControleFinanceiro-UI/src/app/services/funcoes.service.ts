import { Mensagem } from '../models/Respostas';
import { Funcao } from './../models/Funcao';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class FuncoesService {
  private http = inject(HttpClient);

  url = 'api/Funcoes';

  PegarTodos(): Observable<Funcao[]> {
    return this.http.get<Funcao[]>(this.url);
  }

  PegarPeloId(funcaoId: string): Observable<Funcao> {
    const apiUrl = `${this.url}/${funcaoId}`;
    return this.http.get<Funcao>(apiUrl);
  }

  NovaFuncao(funcao: Funcao): Observable<Mensagem> {
    return this.http.post<Mensagem>(this.url, funcao);
  }

  AtualizarFuncao(funcaoId: string, funcao: Funcao): Observable<Mensagem> {
    const apiUrl = `${this.url}/${funcaoId}`;
    return this.http.put<Mensagem>(apiUrl, funcao);
  }

  ExcluirFuncao(funcaoId: string): Observable<Mensagem> {
    const apiUrl = `${this.url}/${funcaoId}`;
    return this.http.delete<Mensagem>(apiUrl);
  }

  FiltrarFuncoes(nomeFuncao: string): Observable<Funcao[]> {
    const apiUrl = `${this.url}/FiltrarFuncoes/${nomeFuncao}`;
    return this.http.get<Funcao[]>(apiUrl);
  }
}
