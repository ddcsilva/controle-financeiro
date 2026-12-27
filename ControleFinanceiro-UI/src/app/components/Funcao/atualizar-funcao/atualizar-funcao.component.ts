import { mensagensDeErro } from 'src/app/services/erros';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FuncoesService } from './../../../services/funcoes.service';
import { Router, ActivatedRoute } from '@angular/router';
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
import { MatButton } from '@angular/material/button';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-atualizar-funcao',
  templateUrl: './atualizar-funcao.component.html',
  styleUrls: ['../listagem-funcoes/listagem-funcoes.component.css'],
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
    MatCardActions,
    MatButton,
  ],
})
export class AtualizarFuncaoComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private funcoesService = inject(FuncoesService);
  private snackBar = inject(MatSnackBar);

  funcaoId: string;
  nomeFuncao: string;
  formulario: FormGroup;
  erros: string[];

  ngOnInit(): void {
    this.erros = [];
    this.funcaoId = this.route.snapshot.params.id;

    this.funcoesService.PegarPeloId(this.funcaoId).subscribe((resultado) => {
      this.nomeFuncao = resultado.name;

      this.formulario = new FormGroup({
        id: new FormControl(resultado.id),
        name: new FormControl(resultado.name, [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(50),
        ]),
        descricao: new FormControl(resultado.descricao, [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(50),
        ]),
      });
    });
  }

  get propriedade() {
    return this.formulario.controls;
  }

  EnviarFormulario(): void {
    this.erros = [];
    const funcao = this.formulario.value;
    this.funcoesService.AtualizarFuncao(this.funcaoId, funcao).subscribe({
      next: (resultado) => {
        this.router.navigate(['/funcoes/listagemfuncoes']);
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

  VoltarListagem(): void {
    this.router.navigate(['/funcoes/listagemfuncoes']);
  }
}
