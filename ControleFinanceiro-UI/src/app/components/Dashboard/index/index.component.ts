import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ChartData, ChartOptions } from 'chart.js';
import { map, startWith, switchMap } from 'rxjs';
import { DadosAnuais, DashboardService, TotalMensal } from '../../../services/dashboard.service';
import { MatCard } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { BaseChartDirective } from 'ng2-charts';
import { AsyncPipe } from '@angular/common';

export function montarGrafico(dados: DadosAnuais): ChartData<'line'> {
  const meses = [...dados.meses].sort((a, b) => a.mesId - b.mesId);
  function serie(label: string, cor: string, totais: TotalMensal[]) {
    const valores = new Map(totais.map((total) => [total.mesId, total.valores]));
    return {
      label,
      data: meses.map((mes) => valores.get(mes.mesId) ?? 0),
      backgroundColor: cor,
      borderColor: cor,
      tension: 0.3,
    };
  }

  return {
    labels: meses.map((mes) => mes.nome),
    datasets: [
      serie('Ganho de R$', '#27ae60', dados.ganhos),
      serie('Despesa de R$', '#c0392b', dados.despesas),
    ],
  };
}

@Component({
  selector: 'app-index',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  imports: [
    MatCard,
    MatIcon,
    MatFormField,
    MatLabel,
    MatSelect,
    ReactiveFormsModule,
    MatOption,
    BaseChartDirective,
    AsyncPipe,
  ],
})
export class IndexComponent {
  private readonly dashboard = inject(DashboardService);
  private readonly usuarioId = sessionStorage.getItem('UsuarioId') ?? '';
  readonly ano = new FormControl(new Date().getFullYear(), { nonNullable: true });
  readonly anos = Array.from({ length: 11 }, (_, i) => this.ano.value - 10 + i);
  readonly resumo$ = this.dashboard.PegarDadosCardsDashboard(this.usuarioId);
  readonly grafico$ = this.ano.valueChanges.pipe(
    startWith(this.ano.value),
    switchMap((ano) => this.dashboard.PegarDadosAnuaisPeloUsuarioId(this.usuarioId, ano)),
    map(montarGrafico),
  );
  readonly opcoes: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { usePointStyle: true } } },
    scales: { y: { beginAtZero: true } },
  };
}
