import { Component, input, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatAutocomplete, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatOption } from '@angular/material/core';
import { MatMenu, MatMenuTrigger, MatMenuItem } from '@angular/material/menu';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { Tabela } from '../tabela';
import { IconComponent } from './icon';

export function paginacao() {
  const texto = new MatPaginatorIntl();
  texto.itemsPerPageLabel = 'Itens por página';
  texto.firstPageLabel = 'Primeira página';
  texto.lastPageLabel = 'Última página';
  texto.nextPageLabel = 'Próxima página';
  texto.previousPageLabel = 'Página anterior';
  texto.getRangeLabel = (pagina, limite, total) => {
    const inicio = pagina * limite;
    return total ? `${inicio + 1}–${Math.min(inicio + limite, total)} de ${total}` : '0 de 0';
  };
  return texto;
}
const nomes: Record<string, string> = {
  nome: 'Nome',
  numero: 'Número do cartão',
  descricao: 'Descrição',
  categoria: 'Categoria',
  valor: 'Valor',
  data: 'Data',
  bandeira: 'Bandeira',
  limite: 'Limite',
  icone: 'Ícone',
  tipo: 'Tipo',
};

@Component({
  selector: 'app-lista',
  templateUrl: './lista.html',
  imports: [
    IconComponent,
    RouterLink,
    ReactiveFormsModule,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatOption,
    MatMenu,
    MatMenuTrigger,
    MatMenuItem,
    MatProgressBar,
  ],
})
export class ListaComponent<T> {
  readonly tabela = input.required<Tabela<T>>();
  readonly titulo = input.required<string>();
  readonly detalhe = input.required<string>();
  readonly criar = input.required<string>();
  readonly rota = input.required<string>();
  readonly pesquisa = input.required<string>();
  readonly grade = signal(false);
  readonly nomes = nomes;

  ordenar(coluna: string) {
    const sort = this.tabela().fonte.sort;
    if (!sort) return;
    sort.sort({ id: coluna, start: 'asc', disableClear: true });
    this.tabela().fonte.paginator?.firstPage();
  }
}
