import { Tabela } from '../../tabela';
import { Funcao } from '../../../models/Funcao';
import { FuncoesService } from './../../../services/funcoes.service';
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

@Component({
  selector: 'app-listagem-funcoes',
  templateUrl: './listagem-funcoes.component.html',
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
  ],
})
export class ListagemFuncoesComponent implements OnInit {
  private readonly servico = inject(FuncoesService);
  readonly tabela = new Tabela<Funcao>((item) => item.name);
  readonly displayedColumns = ['nome', 'descricao', 'acoes'];
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  ngOnInit(): void {
    const padrao = this.tabela.fonte.sortingDataAccessor;
    this.tabela.fonte.sortingDataAccessor = (item, coluna) => {
      if (coluna === 'nome') return item.name;
      return padrao(item, coluna);
    };
    this.tabela.carregar(this.servico.PegarTodos(), this.paginator, this.sort);
  }

  AbrirDialog(item: Funcao): void {
    this.tabela.excluir(item, `da função ${item.name}`, this.servico.ExcluirFuncao(item.id));
  }
}
