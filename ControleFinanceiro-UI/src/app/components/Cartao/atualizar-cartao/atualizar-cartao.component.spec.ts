import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideNgxMask } from 'ngx-mask';
import { AtualizarCartaoComponent } from './atualizar-cartao.component';

describe('AtualizarCartaoComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AtualizarCartaoComponent],
      providers: [
        provideNgxMask(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { params: { id: '7' } } } },
      ],
    });
  });

  it('carrega no formulário o cartão indicado na rota', async () => {
    const fixture = TestBed.createComponent(AtualizarCartaoComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.autoDetectChanges();
    const cartao = {
      cartaoId: 7,
      nome: 'Exemplo',
      bandeira: 'Visa',
      numero: '4111111111111111',
      limite: 500,
      usuarioId: 'teste',
    };
    http.expectOne({ method: 'GET', url: 'api/Cartoes/7' }).flush(cartao);
    await fixture.whenStable();
    expect(fixture.componentInstance.formulario.value).toEqual(cartao);
    expect(fixture.nativeElement.querySelector('input[formControlName="nome"]').value).toBe(
      'Exemplo',
    );
    http.verify();
  });
});
