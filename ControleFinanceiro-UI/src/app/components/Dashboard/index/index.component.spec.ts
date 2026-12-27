import { montarGrafico } from './index.component';

describe('Gráfico anual', () => {
  it('ordena os meses e alinha ganhos e despesas, inclusive os meses sem lançamentos', () => {
    const grafico = montarGrafico({
      meses: [
        { mesId: 3, nome: 'Março' },
        { mesId: 1, nome: 'Janeiro' },
        { mesId: 2, nome: 'Fevereiro' },
      ],
      ganhos: [
        { mesId: 3, valores: 250 },
        { mesId: 1, valores: 500 },
      ],
      despesas: [{ mesId: 2, valores: 99.9 }],
    });
    expect(grafico.labels).toEqual(['Janeiro', 'Fevereiro', 'Março']);
    expect(grafico.datasets[0].data).toEqual([500, 0, 250]);
    expect(grafico.datasets[1].data).toEqual([0, 99.9, 0]);
  });
});
