import { Mensagem } from '../models/Respostas';
import { Ganho } from './../models/Ganho';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GanhosService {
  private http = inject(HttpClient);

  url = 'api/Ganhos';

  PegarGanhosPeloUsuarioId(usuarioId: string): Observable<Ganho[]> {
    const apiUrl = `${this.url}/PegarGanhosPeloUsuarioId/${usuarioId}`;
    return this.http.get<Ganho[]>(apiUrl);
  }

  PegarGanhoPeloId(ganhoId: number): Observable<Ganho> {
    const apiUrl = `${this.url}/${ganhoId}`;
    return this.http.get<Ganho>(apiUrl);
  }

  NovoGanho(ganho: Ganho): Observable<Mensagem> {
    return this.http.post<Mensagem>(this.url, ganho);
  }

  AtualizarGanho(ganhoId: number, ganho: Ganho): Observable<Mensagem> {
    const apiUrl = `${this.url}/${ganhoId}`;
    return this.http.put<Mensagem>(apiUrl, ganho);
  }

  ExcluirGanho(ganhoId: number): Observable<Mensagem> {
    const apiUrl = `${this.url}/${ganhoId}`;
    return this.http.delete<Mensagem>(apiUrl);
  }

  FiltrarGanhos(nomeCategoria: string): Observable<Ganho[]> {
    const apiUrl = `${this.url}/FiltrarGanhos/${nomeCategoria}`;
    return this.http.get<Ganho[]>(apiUrl);
  }
}
