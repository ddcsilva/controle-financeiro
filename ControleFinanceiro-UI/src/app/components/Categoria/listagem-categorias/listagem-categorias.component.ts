import { Tabela } from '../../tabela';
import { Categoria } from '../../../models/Categoria';
import { CategoriasService } from './../../../services/categorias.service';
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
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-listagem-categorias',
  templateUrl: './listagem-categorias.component.html',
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
    MatIcon,
  ],
})
export class ListagemCategoriasComponent implements OnInit {
  private readonly servico = inject(CategoriasService);
  readonly tabela = new Tabela<Categoria>((item) => item.nome);
  readonly displayedColumns = ['nome', 'icone', 'tipo', 'acoes'];
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  ngOnInit(): void {
    const padrao = this.tabela.fonte.sortingDataAccessor;
    this.tabela.fonte.sortingDataAccessor = (item, coluna) => {
      if (coluna === 'tipo') return item.tipo.nome;
      return padrao(item, coluna);
    };
    this.tabela.carregar(this.servico.PegarTodos(), this.paginator, this.sort);
  }

  AbrirDialog(item: Categoria): void {
    this.tabela.excluir(
      item,
      `da categoria ${item.nome}`,
      this.servico.ExcluirCategoria(item.categoriaId),
    );
  }
}
