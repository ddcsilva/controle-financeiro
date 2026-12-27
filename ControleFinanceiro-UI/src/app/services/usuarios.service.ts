import { Mensagem, Sessao } from '../models/Respostas';
import { AtualizarUsuario } from './../models/AtualizarUsuario';
import { DadosLogin } from './../models/DadosLogin';
import { DadosRegistro } from './../models/DadosRegistro';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UsuariosService {
  private http = inject(HttpClient);

  url = 'api/Usuarios';

  SalvarFoto(formData: FormData): Observable<{ foto: string }> {
    const apiUrl = `${this.url}/SalvarFoto`;
    return this.http.post<{ foto: string }>(apiUrl, formData);
  }

  RegistrarUsuario(dadosRegistro: DadosRegistro): Observable<Sessao> {
    const apiUrl = `${this.url}/RegistrarUsuario`;
    return this.http.post<Sessao>(apiUrl, dadosRegistro);
  }

  LogarUsuario(dadosLogin: DadosLogin): Observable<Sessao> {
    const apiUrl = `${this.url}/LogarUsuario`;
    return this.http.post<Sessao>(apiUrl, dadosLogin);
  }

  RetornarFotoUsuario(id: string): Observable<{ imagem: string }> {
    const apiUrl = `${this.url}/RetornarFotoUsuario/${id}`;
    return this.http.get<{ imagem: string }>(apiUrl);
  }

  PegarUsuarioPeloId(id: string): Observable<AtualizarUsuario> {
    const apiUrl = `${this.url}/${id}`;
    return this.http.get<AtualizarUsuario>(apiUrl);
  }

  AtualizarUsuario(atualizarUsuario: AtualizarUsuario): Observable<Mensagem> {
    const apiUrl = `${this.url}/AtualizarUsuario`;
    return this.http.put<Mensagem>(apiUrl, atualizarUsuario);
  }
}
