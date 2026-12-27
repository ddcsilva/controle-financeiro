import { Mensagem } from '../models/Respostas';
import { Categoria } from './../models/Categoria';
import { Observable } from 'rxjs';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class CategoriasService {
  private http = inject(HttpClient);

  url = 'api/Categorias';

  PegarTodos(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.url);
  }

  PegarCategoriaPeloId(categoriaId: number): Observable<Categoria> {
    const apiUrl = `${this.url}/${categoriaId}`;
    return this.http.get<Categoria>(apiUrl);
  }

  NovaCategoria(categoria: Categoria): Observable<Mensagem> {
    return this.http.post<Mensagem>(this.url, categoria);
  }

  AtualizarCategoria(categoriaId: number, categoria: Categoria): Observable<Mensagem> {
    const apiUrl = `${this.url}/${categoriaId}`;
    return this.http.put<Mensagem>(apiUrl, categoria);
  }

  ExcluirCategoria(categoriaId: number): Observable<Mensagem> {
    const apiUrl = `${this.url}/${categoriaId}`;
    return this.http.delete<Mensagem>(apiUrl);
  }

  FiltrarCategorias(nomeCategoria: string): Observable<Categoria[]> {
    const apiUrl = `${this.url}/FiltrarCategorias/${nomeCategoria}`;
    return this.http.get<Categoria[]>(apiUrl);
  }

  FiltrarCategoriasDespesas(): Observable<Categoria[]> {
    const apiUrl = `${this.url}/FiltrarCategoriasDespesas`;
    return this.http.get<Categoria[]>(apiUrl);
  }

  FiltrarCategoriasGanhos(): Observable<Categoria[]> {
    const apiUrl = `${this.url}/FiltrarCategoriasGanhos`;
    return this.http.get<Categoria[]>(apiUrl);
  }
}
