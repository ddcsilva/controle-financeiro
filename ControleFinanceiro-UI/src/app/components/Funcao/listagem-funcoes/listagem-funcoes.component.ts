import { Tabela } from '../../tabela';
import { Funcao } from '../../../models/Funcao';
import { ReactiveFormsModule } from '@angular/forms';
import { FuncoesService } from './../../../services/funcoes.service';
import { MatSort, MatSortHeader } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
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
import { Component, OnInit, ViewChild, inject } from '@angular/core';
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
  selector: 'app-listagem-funcoes',
  templateUrl: './listagem-funcoes.component.html',
  styleUrls: ['./listagem-funcoes.component.css'],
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
    MatMiniFabButton,
    MatIcon,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRowDef,
    MatRow,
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
