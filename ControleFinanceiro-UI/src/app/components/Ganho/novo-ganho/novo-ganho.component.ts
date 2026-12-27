import { mensagensDeErro } from 'src/app/services/erros';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MesService } from './../../../services/mes.service';
import { CategoriasService } from './../../../services/categorias.service';
import { GanhosService } from './../../../services/ganhos.service';
import { Router } from '@angular/router';
import { Mes } from './../../../models/Mes';
import { Categoria } from 'src/app/models/Categoria';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';

import { CampoComponent, EditorComponent } from 'src/app/components/ui/formulario';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatProgressBar } from '@angular/material/progress-bar';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-novo-ganho',
  templateUrl: '../editor.html',
  imports: [
    ReactiveFormsModule,
    CampoComponent,
    EditorComponent,
    MatProgressBar,
    MatSelect,
    MatOption,
  ],
})
export class NovoGanhoComponent implements OnInit {
  readonly editando = false;
  private router = inject(Router);
  private ganhosService = inject(GanhosService);
  private categoriasService = inject(CategoriasService);
  private mesesService = inject(MesService);
  private snackBar = inject(MatSnackBar);

  formulario: FormGroup;
  categorias: Categoria[];
  meses: Mes[];
  usuarioId: string = sessionStorage.getItem('UsuarioId') ?? '';
  erros: string[];

  ngOnInit(): void {
    this.erros = [];

    this.categoriasService.FiltrarCategoriasGanhos().subscribe((resultado) => {
      this.categorias = resultado;
    });

    this.mesesService.PegarTodos().subscribe((resultado) => {
      this.meses = resultado;
    });

    this.formulario = new FormGroup({
      descricao: new FormControl(null, [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(50),
      ]),
      categoriaId: new FormControl(null, [Validators.required]),
      valor: new FormControl(null, [Validators.required]),
      dia: new FormControl(null, [Validators.required]),
      mesId: new FormControl(null, [Validators.required]),
      ano: new FormControl(null, [Validators.required]),
      usuarioId: new FormControl(this.usuarioId),
    });
  }

  get propriedade() {
    return this.formulario.controls;
  }

  EnviarFormulario(): void {
    this.erros = [];
    const ganho = { ...this.formulario.value };
    if (typeof ganho.valor === 'string') ganho.valor = ganho.valor.replace(',', '.');
    this.ganhosService.NovoGanho(ganho).subscribe({
      next: (resultado) => {
        this.router.navigate(['/ganhos/listagemganhos']);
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
    this.router.navigate(['/ganhos/listagemganhos']);
  }
}
