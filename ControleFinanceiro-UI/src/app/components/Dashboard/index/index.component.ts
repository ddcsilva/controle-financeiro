import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ChartData, ChartOptions, ScriptableContext } from 'chart.js';
import { catchError, forkJoin, map, of, startWith, switchMap } from 'rxjs';
import { DadosAnuais, DashboardService, TotalMensal } from '../../../services/dashboard.service';
import { GanhosService } from '../../../services/ganhos.service';
import { DespesasService } from '../../../services/despesas.service';
import { MatMenu, MatMenuTrigger, MatMenuItem } from '@angular/material/menu';
import { MatSelect, MatOption } from '@angular/material/select';
import { BaseChartDirective } from 'ng2-charts';
import { AsyncPipe } from '@angular/common';
import { IconComponent } from '../../ui/icon';
import { ReaisPipe, reais } from '../../ui/formatos';

export function montarGrafico(dados: DadosAnuais): ChartData<'line'> {
  const meses = [...dados.meses].sort((a, b) => a.mesId - b.mesId);
  function serie(label: string, cor: string, totais: TotalMensal[]) {
    const valores = new Map(totais.map((total) => [total.mesId, total.valores]));
    return {
      label,
      data: meses.map((mes) => valores.get(mes.mesId) ?? 0),
      borderColor: cor,
      borderWidth: 2.6,
      pointRadius: 3,
      pointHoverRadius: 5,
      pointBackgroundColor: cor,
      pointBorderColor: '#fff',
      pointBorderWidth: 1.6,
      fill: true,
      tension: 0.32,
      cubicInterpolationMode: 'monotone' as const,
      backgroundColor: ({ chart }: ScriptableContext<'line'>) => {
        const area = chart.chartArea;
        if (!area) return cor + '17';
        const gradient = chart.ctx.createLinearGradient(0, area.top, 0, area.bottom);
        gradient.addColorStop(0, cor + '35');
        gradient.addColorStop(1, cor + '02');
        return gradient;
      },
    };
  }
  return {
    labels: meses.map((mes) => mes.nome),
    datasets: [
      serie('Ganhos', '#089967', dados.ganhos),
      serie('Despesas', '#e34b69', dados.despesas),
    ],
  };
}

const formataEscala = new Intl.NumberFormat('pt-BR', {
  notation: 'compact',
  maximumFractionDigits: 1,
});
const fonte = { family: "'Plus Jakarta Sans Variable',sans-serif", size: 11 };

@Component({
  selector: 'app-index',
  templateUrl: './index.component.html',
  styleUrl: './index.component.css',
  imports: [
    MatMenu,
    MatMenuTrigger,
    MatMenuItem,
    MatSelect,
    ReactiveFormsModule,
    MatOption,
    BaseChartDirective,
    AsyncPipe,
    IconComponent,
    ReaisPipe,
    RouterLink,
  ],
})
export class IndexComponent {
  private readonly dashboard = inject(DashboardService);
  private readonly usuarioId = sessionStorage.getItem('UsuarioId') ?? '';
  readonly ano = new FormControl(new Date().getFullYear(), { nonNullable: true });
  readonly anos = Array.from({ length: 11 }, (_, i) => this.ano.value - i);
  readonly resumo$ = this.dashboard.PegarDadosCardsDashboard(this.usuarioId);
  readonly grafico$ = this.ano.valueChanges.pipe(
    startWith(this.ano.value),
    switchMap((ano) => this.dashboard.PegarDadosAnuaisPeloUsuarioId(this.usuarioId, ano)),
    map(montarGrafico),
  );
  readonly recentes$ = forkJoin([
    inject(GanhosService).PegarGanhosPeloUsuarioId(this.usuarioId),
    inject(DespesasService).PegarDespesasPeloUsuarioId(this.usuarioId),
  ]).pipe(
    map(([ganhos, despesas]) =>
      [...ganhos, ...despesas]
        .map((item) => ({
          descricao: item.descricao,
          valor: item.valor,
          entrada: 'ganhoId' in item,
          data: new Date(item.ano, item.mesId - 1, item.dia),
          rota:
            'ganhoId' in item
              ? ['/ganhos/atualizarganho', item.ganhoId]
              : ['/despesas/atualizardespesa', item.despesaId],
        }))
        .sort((a, b) => b.data.getTime() - a.data.getTime())
        .slice(0, 5),
    ),
    catchError(() => of(null)),
  );
  readonly opcoes: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        align: 'start',
        labels: {
          usePointStyle: true,
          boxWidth: 8,
          boxHeight: 8,
          padding: 18,
          color: '#454e66',
          font: { ...fonte, size: 12 },
        },
      },
      tooltip: {
        padding: 12,
        callbacks: { label: (ctx) => ctx.dataset.label + '  ' + reais(ctx.parsed.y ?? 0) },
      },
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        ticks: {
          font: fonte,
          color: '#606a82',
          maxRotation: 0,
          callback(value) {
            return this.getLabelForValue(Number(value)).slice(0, 3);
          },
        },
      },
      y: {
        border: { display: false, dash: [4, 4] },
        grid: { color: '#e7eaf2' },
        beginAtZero: true,
        ticks: {
          padding: 8,
          maxTicksLimit: 6,
          font: fonte,
          color: '#606a82',
          callback: (value) => 'R$ ' + formataEscala.format(Number(value)),
        },
      },
    },
  };
}
