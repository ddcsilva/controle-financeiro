import { mensagensDeErro } from 'src/app/services/erros';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MesService } from './../../../services/mes.service';
import { CategoriasService } from './../../../services/categorias.service';
import { CartoesService } from './../../../services/cartoes.service';
import { DespesasService } from './../../../services/despesas.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Mes } from './../../../models/Mes';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Cartao } from 'src/app/models/Cartao';
import { Categoria } from 'src/app/models/Categoria';

import { CampoComponent, EditorComponent } from 'src/app/components/ui/formulario';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatProgressBar } from '@angular/material/progress-bar';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-nova-despesa',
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
export class NovaDespesaComponent implements OnInit {
  readonly editando = false;
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private despesasService = inject(DespesasService);
  private cartoesService = inject(CartoesService);
  private categoriasService = inject(CategoriasService);
  private mesesService = inject(MesService);

  formulario: FormGroup;
  cartoes: Cartao[];
  categorias: Categoria[];
  meses: Mes[];
  usuarioId: string = sessionStorage.getItem('UsuarioId') ?? '';
  erros: string[];

  ngOnInit(): void {
    this.erros = [];

    this.cartoesService.PegarCartoesPeloUsuarioId(this.usuarioId).subscribe((resultado) => {
      this.cartoes = resultado;
    });

    this.categoriasService.FiltrarCategoriasDespesas().subscribe((resultado) => {
      this.categorias = resultado;
    });

    this.mesesService.PegarTodos().subscribe((resultado) => {
      this.meses = resultado;
    });

    this.formulario = new FormGroup({
      cartaoId: new FormControl(null, [Validators.required]),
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

  VoltarListagem(): void {
    this.router.navigate(['/despesas/listagemdespesas']);
  }

  EnviarFormulario(): void {
    this.erros = [];
    const despesa = { ...this.formulario.value };
    if (typeof despesa.valor === 'string') despesa.valor = despesa.valor.replace(',', '.');

    this.despesasService.NovaDespesa(despesa).subscribe({
      next: (resultado) => {
        this.router.navigate(['/despesas/listagemdespesas']);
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
