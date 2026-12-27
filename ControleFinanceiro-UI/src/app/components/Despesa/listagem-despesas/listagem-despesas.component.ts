import { Tabela } from '../../tabela';
import { Despesa } from '../../../models/Despesa';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSort, MatSortHeader } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { DespesasService } from './../../../services/despesas.service';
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
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatGridList, MatGridTile } from '@angular/material/grid-list';
import { MatButton, MatMiniFabButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { MatDivider } from '@angular/material/divider';
import { MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatAutocompleteTrigger, MatAutocomplete } from '@angular/material/autocomplete';
import { MatOption } from '@angular/material/select';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-listagem-despesas',
  templateUrl: './listagem-despesas.component.html',
  styleUrls: ['./listagem-despesas.component.css'],
  imports: [
    MatProgressBar,
    MatGridList,
    MatGridTile,
    MatButton,
    RouterLink,
    MatDivider,
    ReactiveFormsModule,
    MatFormField,
    MatInput,
    MatAutocompleteTrigger,
    MatAutocomplete,
    MatOption,
    MatTable,
    MatSort,
    MatColumnDef,
    MatHeaderCellDef,
    MatHeaderCell,
    MatSortHeader,
    MatCellDef,
    MatCell,
    MatIcon,
    MatMiniFabButton,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRowDef,
    MatRow,
    MatPaginator,
  ],
})
export class ListagemDespesasComponent implements OnInit {
  private readonly servico = inject(DespesasService);
  readonly tabela = new Tabela<Despesa>((item) => item.categoria.nome);
  readonly displayedColumns = ['numero', 'descricao', 'categoria', 'valor', 'data', 'acoes'];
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
      `da despesa de R$ ${item.valor}`,
      this.servico.ExcluirDespesa(item.despesaId),
    );
  }
}
