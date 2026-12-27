import { Tabela } from '../../tabela';
import { Ganho } from '../../../models/Ganho';
import { GanhosService } from './../../../services/ganhos.service';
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
  selector: 'app-listagem-ganhos',
  templateUrl: './listagem-ganhos.component.html',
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
export class ListagemGanhosComponent implements OnInit {
  private readonly servico = inject(GanhosService);
  readonly tabela = new Tabela<Ganho>((item) => item.categoria.nome);
  readonly displayedColumns = ['descricao', 'categoria', 'data', 'valor', 'acoes'];
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  ngOnInit(): void {
    const padrao = this.tabela.fonte.sortingDataAccessor;
    this.tabela.fonte.sortingDataAccessor = (item, coluna) => {
      if (coluna === 'categoria') return item.categoria.nome;
      if (coluna === 'data') return item.ano * 10000 + item.mesId * 100 + item.dia;
      return padrao(item, coluna);
    };
    this.tabela.carregar(
      this.servico.PegarGanhosPeloUsuarioId(sessionStorage.getItem('UsuarioId') ?? ''),
      this.paginator,
      this.sort,
    );
  }

  AbrirDialog(item: Ganho): void {
    this.tabela.excluir(
      item,
      `do ganho de ${reais(item.valor)}`,
      this.servico.ExcluirGanho(item.ganhoId),
    );
  }
}
