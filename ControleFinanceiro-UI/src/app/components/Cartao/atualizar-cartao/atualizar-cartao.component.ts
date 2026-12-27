import { mensagensDeErro } from 'src/app/services/erros';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { CartoesService } from './../../../services/cartoes.service';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';

import { CampoComponent, EditorComponent } from 'src/app/components/ui/formulario';
import { NgxMaskDirective } from 'ngx-mask';
import { MatProgressBar } from '@angular/material/progress-bar';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-atualizar-cartao',
  templateUrl: '../editor.html',
  imports: [ReactiveFormsModule, CampoComponent, EditorComponent, MatProgressBar, NgxMaskDirective],
})
export class AtualizarCartaoComponent implements OnInit {
  readonly editando = true;
  private cartoesService = inject(CartoesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);

  formulario: FormGroup;
  cartaoId: number;
  erros: string[];

  ngOnInit(): void {
    this.erros = [];
    this.cartaoId = this.route.snapshot.params.id;

    this.cartoesService.PegarCartaoPeloId(this.cartaoId).subscribe((resultado) => {
      this.formulario = new FormGroup({
        cartaoId: new FormControl(resultado.cartaoId),
        nome: new FormControl(resultado.nome, [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(20),
        ]),
        bandeira: new FormControl(resultado.bandeira, [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(15),
        ]),
        numero: new FormControl(resultado.numero, [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(20),
        ]),
        limite: new FormControl(resultado.limite, [Validators.required]),
        usuarioId: new FormControl(resultado.usuarioId),
      });
    });
  }

  get propriedade() {
    return this.formulario.controls;
  }

  VoltarListagem(): void {
    this.router.navigate(['cartoes/listagemcartoes']);
  }

  EnviarFormulario(): void {
    this.erros = [];
    const cartao = { ...this.formulario.value };
    if (typeof cartao.limite === 'string') cartao.limite = cartao.limite.replace(',', '.');

    this.cartoesService.AtualizarCartao(this.cartaoId, cartao).subscribe({
      next: (resultado) => {
        this.router.navigate(['cartoes/listagemcartoes']);
        this.snackBar.open(resultado.mensagem, undefined, {
          duration: 2000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      },
      error: (erro) => {
        this.erros = mensagensDeErro(erro);
      },
    });
  }
}
