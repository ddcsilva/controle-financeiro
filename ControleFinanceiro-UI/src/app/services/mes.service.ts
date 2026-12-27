import { Mes } from './../models/Mes';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MesService {
  private http = inject(HttpClient);

  url = 'api/Meses';

  PegarTodos(): Observable<Mes[]> {
    return this.http.get<Mes[]>(this.url);
  }
}
