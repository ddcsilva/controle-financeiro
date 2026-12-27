import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { IconComponent } from './ui/icon';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { filter, Observable, switchMap } from 'rxjs';
import { Mensagem } from '../models/Respostas';

@Component({
  selector: 'app-confirmar-exclusao',
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, IconComponent, MatDialogClose],
  template: `
    <h2 mat-dialog-title>Excluir registro?</h2>
    <div mat-dialog-content>Prosseguir com a exclusão {{ item }}?</div>
    <mat-dialog-actions align="end">
      <button class="btn" mat-dialog-close>Cancelar</button>
      <button class="btn danger" [mat-dialog-close]="true">
        <app-icon name="trash" [size]="17" />Excluir
      </button>
    </mat-dialog-actions>
  `,
})
class ConfirmarExclusaoComponent {
  readonly item = inject<string>(MAT_DIALOG_DATA);
}

// As listagens já recebem todos os registros autorizados pela API.
// A busca e o preenchimento automático usam a mesma lista, mesmo após uma exclusão.
export class Tabela<T> {
  private readonly dialog = inject(MatDialog);
  private readonly aviso = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);
  readonly fonte = new MatTableDataSource<T>();
  readonly busca = new FormControl('', { nonNullable: true });
  readonly opcoes = signal<string[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal(false);

  constructor(private readonly campo: (item: T) => string) {
    this.fonte.filterPredicate = (item, filtro) => campo(item).toLowerCase().includes(filtro);
    this.busca.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.filtrar();
      this.fonte.paginator?.firstPage();
    });
  }

  carregar(dados: Observable<T[]>, paginator: MatPaginator, sort: MatSort): void {
    this.fonte.paginator = paginator;
    this.fonte.sort = sort;
    dados.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (itens) => {
        this.fonte.data = itens;
        this.filtrar();
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
        this.aviso.open('Não foi possível carregar os registros.', 'Fechar');
      },
    });
  }

  private filtrar(): void {
    this.fonte.filter = this.busca.value.trim().toLowerCase();
    this.opcoes.set([...new Set(this.fonte.filteredData.map(this.campo))]);
  }

  excluir(item: T, descricao: string, pedido: Observable<Mensagem>): void {
    this.dialog
      .open(ConfirmarExclusaoComponent, {
        data: descricao,
        width: '410px',
        maxWidth: 'calc(100vw - 30px)',
      })
      .afterClosed()
      .pipe(
        filter((confirmado) => confirmado === true),
        switchMap(() => pedido),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ mensagem }) => {
          this.fonte.data = this.fonte.data.filter((registro) => registro !== item);
          this.filtrar();
          this.aviso.open(mensagem, undefined, {
            duration: 2000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        },
        error: (erro) => {
          const mensagem =
            erro.status === 409 && typeof erro.error === 'string'
              ? erro.error
              : 'Não foi possível excluir o registro.';
          this.aviso.open(mensagem, undefined, { duration: 3500 });
        },
      });
  }
}
