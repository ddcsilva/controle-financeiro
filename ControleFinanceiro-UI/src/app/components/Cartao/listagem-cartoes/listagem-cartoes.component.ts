import { Tabela } from '../../tabela';
import { Cartao } from '../../../models/Cartao';
import { CartoesService } from './../../../services/cartoes.service';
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
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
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
  selector: 'app-listagem-cartoes',
  templateUrl: './listagem-cartoes.component.html',
  styleUrls: ['./listagem-cartoes.component.css'],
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
export class ListagemCartoesComponent implements OnInit {
  private readonly servico = inject(CartoesService);
  readonly tabela = new Tabela<Cartao>((item) => item.numero);
  readonly displayedColumns = ['nome', 'bandeira', 'numero', 'limite', 'acoes'];
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  ngOnInit(): void {
    const padrao = this.tabela.fonte.sortingDataAccessor;
    this.tabela.fonte.sortingDataAccessor = (item, coluna) => {
      if (coluna === 'numero') return item.numero;
      return padrao(item, coluna);
    };
    this.tabela.carregar(
      this.servico.PegarCartoesPeloUsuarioId(sessionStorage.getItem('UsuarioId') ?? ''),
      this.paginator,
      this.sort,
    );
  }

  AbrirDialog(item: Cartao): void {
    this.tabela.excluir(
      item,
      `do cartão ${item.numero}`,
      this.servico.ExcluirCartao(item.cartaoId),
    );
  }
}
