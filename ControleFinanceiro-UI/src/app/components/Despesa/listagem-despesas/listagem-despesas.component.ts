import { Tabela } from '../../tabela';
import { Despesa } from '../../../models/Despesa';
import { DespesasService } from './../../../services/despesas.service';
import { Component, OnInit, inject, ViewChild } from '@angular/core';
import {
  MatTable,
  MatColumnDef,
  MatHeaderCellDef,
  MatHeaderCell,
  MatCellDef,
  MatCell,
  MatHeaderRowDef,
  MatHeaderRow,
  MatRowDef,
  MatRow,
} from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortHeader } from '@angular/material/sort';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../ui/icon';
import { ListaComponent } from '../../ui/lista';
import { ReaisPipe, reais } from '../../ui/formatos';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-listagem-despesas',
  templateUrl: './listagem-despesas.component.html',
  imports: [
    IconComponent,
    ListaComponent,
    RouterLink,
    MatTable,
    MatColumnDef,
    MatHeaderCellDef,
    MatHeaderCell,
    MatCellDef,
    MatCell,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRowDef,
    MatRow,
    MatSort,
    MatSortHeader,
    MatPaginator,
    ReaisPipe,
    MatIcon,
  ],
})
export class ListagemDespesasComponent implements OnInit {
  private readonly servico = inject(DespesasService);
  readonly tabela = new Tabela<Despesa>((item) => item.categoria.nome);
  readonly displayedColumns = ['descricao', 'categoria', 'numero', 'data', 'valor', 'acoes'];
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  ngOnInit(): void {
    const padrao = this.tabela.fonte.sortingDataAccessor;
    this.tabela.fonte.sortingDataAccessor = (item, coluna) => {
      if (coluna === 'numero') return item.cartao.numero;
      if (coluna === 'categoria') return item.categoria.nome;
      if (coluna === 'data') return item.ano * 10000 + item.mesId * 100 + item.dia;
      return padrao(item, coluna);
    };
    this.tabela.carregar(
      this.servico.PegarDespesasPeloUsuarioId(sessionStorage.getItem('UsuarioId') ?? ''),
      this.paginator,
      this.sort,
    );
  }

  AbrirDialog(item: Despesa): void {
    this.tabela.excluir(
      item,
      `da despesa de ${reais(item.valor)}`,
      this.servico.ExcluirDespesa(item.despesaId),
    );
  }
}
