import { mensagensDeErro } from 'src/app/services/erros';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FuncoesService } from './../../../services/funcoes.service';
import { Router } from '@angular/router';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';

import { CampoComponent, EditorComponent } from 'src/app/components/ui/formulario';
import { MatProgressBar } from '@angular/material/progress-bar';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-nova-funcao',
  templateUrl: '../editor.html',
  imports: [ReactiveFormsModule, CampoComponent, EditorComponent, MatProgressBar],
})
export class NovaFuncaoComponent implements OnInit {
  readonly editando = false;
  private router = inject(Router);
  private funcoesService = inject(FuncoesService);
  private snackBar = inject(MatSnackBar);

  formulario: FormGroup;
  erros: string[];

  ngOnInit(): void {
    this.erros = [];

    this.formulario = new FormGroup({
      name: new FormControl(null, [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(50),
      ]),
      descricao: new FormControl(null, [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(50),
      ]),
    });
  }

  get propriedade() {
    return this.formulario.controls;
  }

  EnviarFormulario(): void {
    const funcao = this.formulario.value;
    this.erros = [];
    this.funcoesService.NovaFuncao(funcao).subscribe({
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
