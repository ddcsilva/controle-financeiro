import { mensagensDeErro } from 'src/app/services/erros';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { CartoesService } from './../../../services/cartoes.service';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatProgressBar } from '@angular/material/progress-bar';
import {
  MatCard,
  MatCardHeader,
  MatCardTitle,
  MatCardContent,
  MatCardActions,
} from '@angular/material/card';
import { MatDivider } from '@angular/material/divider';
import { MatFormField, MatLabel, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { NgxMaskDirective } from 'ngx-mask';
import { MatButton } from '@angular/material/button';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-atualizar-cartao',
  templateUrl: './atualizar-cartao.component.html',
  styleUrls: ['../listagem-cartoes/listagem-cartoes.component.css'],
  imports: [
    MatProgressBar,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    ReactiveFormsModule,
    MatDivider,
    MatCardContent,
    MatFormField,
    MatLabel,
    MatInput,
    MatError,
    NgxMaskDirective,
    MatCardActions,
    MatButton,
  ],
})
export class AtualizarCartaoComponent implements OnInit {
  private cartoesService = inject(CartoesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);

  formulario: FormGroup;
  numeroCartao: string;
  cartaoId: number;
  erros: string[];

  ngOnInit(): void {
    this.erros = [];
    this.cartaoId = this.route.snapshot.params.id;

    this.cartoesService.PegarCartaoPeloId(this.cartaoId).subscribe((resultado) => {
      this.numeroCartao = resultado.numero;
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
    const cartao = this.formulario.value;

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
