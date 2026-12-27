import { Tipo } from './../models/Tipo';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TiposService {
  private http = inject(HttpClient);

  url: string = 'api/Tipos';

  PegarTodos(): Observable<Tipo[]> {
    return this.http.get<Tipo[]>(this.url);
  }
}
