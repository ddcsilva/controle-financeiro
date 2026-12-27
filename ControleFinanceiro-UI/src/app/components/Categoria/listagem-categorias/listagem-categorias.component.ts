import { Tabela } from '../../tabela';
import { Categoria } from '../../../models/Categoria';
import { ReactiveFormsModule } from '@angular/forms';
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
  selector: 'app-listagem-categorias',
  templateUrl: './listagem-categorias.component.html',
  styleUrls: ['./listagem-categorias.component.css'],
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
