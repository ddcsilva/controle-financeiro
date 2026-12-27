import { mensagensDeErro } from 'src/app/services/erros';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MesService } from './../../../services/mes.service';
import { CategoriasService } from './../../../services/categorias.service';
import { GanhosService } from './../../../services/ganhos.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Categoria } from './../../../models/Categoria';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Mes } from 'src/app/models/Mes';

import { CampoComponent, EditorComponent } from 'src/app/components/ui/formulario';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatProgressBar } from '@angular/material/progress-bar';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-atualizar-ganho',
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
export class AtualizarGanhoComponent implements OnInit {
  readonly editando = true;
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private ganhosService = inject(GanhosService);
  private categoriasService = inject(CategoriasService);
  private mesesService = inject(MesService);
  private snackBar = inject(MatSnackBar);

  ganhoId: number;
  categorias: Categoria[];
  meses: Mes[];
  formulario: FormGroup;
  erros: string[];

  ngOnInit(): void {
    this.erros = [];
    this.ganhoId = this.route.snapshot.params.id;

    this.categoriasService.FiltrarCategoriasGanhos().subscribe((resultado) => {
      this.categorias = resultado;
    });

    this.mesesService.PegarTodos().subscribe((resultado) => {
      this.meses = resultado;
    });

    this.ganhosService.PegarGanhoPeloId(this.ganhoId).subscribe((resultado) => {
      this.formulario = new FormGroup({
        ganhoId: new FormControl(resultado.ganhoId),
        descricao: new FormControl(resultado.descricao, [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(50),
        ]),
        categoriaId: new FormControl(resultado.categoriaId, [Validators.required]),
        valor: new FormControl(resultado.valor, [Validators.required]),
        dia: new FormControl(resultado.dia, [Validators.required]),
        mesId: new FormControl(resultado.mesId, [Validators.required]),
        ano: new FormControl(resultado.ano, [Validators.required]),
        usuarioId: new FormControl(resultado.usuarioId),
      });
    });
  }

  get propriedade() {
    return this.formulario.controls;
  }

  EnviarFormulario(): void {
    this.erros = [];
    const ganho = { ...this.formulario.value };
    if (typeof ganho.valor === 'string') ganho.valor = ganho.valor.replace(',', '.');
    this.ganhosService.AtualizarGanho(this.ganhoId, ganho).subscribe({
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
