import { Pipe, PipeTransform } from '@angular/core';
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const reais = (valor: number) => moeda.format(valor);

@Pipe({ name: 'brl' })
export class ReaisPipe implements PipeTransform {
  transform(valor: number) {
    return reais(valor);
  }
}
