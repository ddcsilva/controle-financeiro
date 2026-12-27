import { mensagensDeErro } from 'src/app/services/erros';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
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
  selector: 'app-novo-cartao',
  templateUrl: './novo-cartao.component.html',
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
export class NovoCartaoComponent implements OnInit {
  private cartoesService = inject(CartoesService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  formulario: FormGroup;
  erros: string[];
  usuarioId: string = sessionStorage.getItem('UsuarioId') ?? '';

  ngOnInit(): void {
    this.erros = [];

    this.formulario = new FormGroup({
      nome: new FormControl(null, [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(20),
      ]),
      bandeira: new FormControl(null, [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(15),
      ]),
      numero: new FormControl(null, [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(20),
      ]),
      limite: new FormControl(null, [Validators.required]),
      usuarioId: new FormControl(this.usuarioId),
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

    this.cartoesService.NovoCartao(cartao).subscribe({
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
