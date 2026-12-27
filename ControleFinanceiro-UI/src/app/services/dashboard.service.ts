import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Mes } from '../models/Mes';

interface Resumo {
  qtdCartoes: number;
  ganhoTotal: number;
  despesaTotal: number;
  saldo: number;
}

export interface TotalMensal {
  mesId: number;
  valores: number;
}

export interface DadosAnuais {
  meses: Mes[];
  ganhos: TotalMensal[];
  despesas: TotalMensal[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);

  PegarDadosCardsDashboard(usuarioId: string) {
    return this.http.get<Resumo>(`api/Dashboard/PegarDadosCardsDashboard/${usuarioId}`);
  }

  PegarDadosAnuaisPeloUsuarioId(usuarioId: string, ano: number) {
    return this.http.get<DadosAnuais>(
      `api/Dashboard/PegarDadosAnuaisPeloUsuarioId/${usuarioId}/${ano}`,
    );
  }
}
