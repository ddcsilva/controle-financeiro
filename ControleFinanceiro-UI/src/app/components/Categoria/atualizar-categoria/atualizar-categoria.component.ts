import { mensagensDeErro } from 'src/app/services/erros';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { CategoriasService } from './../../../services/categorias.service';
import { TiposService } from './../../../services/tipos.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Tipo } from './../../../models/Tipo';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CampoComponent, EditorComponent } from 'src/app/components/ui/formulario';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatIcon } from '@angular/material/icon';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-atualizar-categoria',
  templateUrl: '../editor.html',
  imports: [
    ReactiveFormsModule,
    CampoComponent,
    EditorComponent,
    MatProgressBar,
    MatSelect,
    MatOption,
    MatIcon,
  ],
})
export class AtualizarCategoriaComponent implements OnInit {
  readonly editando = true;
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private tiposService = inject(TiposService);
  private categoriasService = inject(CategoriasService);
  private snackBar = inject(MatSnackBar);

  categoriaId: number;
  tipos: Tipo[];
  formulario: FormGroup;
  erros: string[];

  ngOnInit(): void {
    this.erros = [];
    this.categoriaId = this.route.snapshot.params.id;
    this.tiposService.PegarTodos().subscribe((resultado) => {
      this.tipos = resultado;
    });

    this.categoriasService.PegarCategoriaPeloId(this.categoriaId).subscribe((resultado) => {
      this.formulario = new FormGroup({
        categoriaId: new FormControl(resultado.categoriaId),
        nome: new FormControl(resultado.nome, [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(50),
        ]),
        icone: new FormControl(resultado.icone, [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(15),
        ]),
        tipoId: new FormControl(resultado.tipoId, [Validators.required]),
      });
    });
  }

  get propriedade() {
    return this.formulario.controls;
  }

  EnviarFormulario(): void {
    const categoria = this.formulario.value;
    this.erros = [];
    this.categoriasService.AtualizarCategoria(this.categoriaId, categoria).subscribe({
      next: (resultado) => {
        this.router.navigate(['categorias/listagemcategorias']);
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
    this.router.navigate(['categorias/listagemcategorias']);
  }
}
