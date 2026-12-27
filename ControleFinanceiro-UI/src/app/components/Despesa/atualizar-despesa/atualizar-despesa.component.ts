import { mensagensDeErro } from 'src/app/services/erros';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, ActivatedRoute } from '@angular/router';
import { MesService } from './../../../services/mes.service';
import { CategoriasService } from './../../../services/categorias.service';
import { CartoesService } from './../../../services/cartoes.service';
import { DespesasService } from './../../../services/despesas.service';
import { Mes } from './../../../models/Mes';
import { Categoria } from 'src/app/models/Categoria';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Cartao } from 'src/app/models/Cartao';

import { CampoComponent, EditorComponent } from 'src/app/components/ui/formulario';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatProgressBar } from '@angular/material/progress-bar';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-atualizar-despesa',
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
export class AtualizarDespesaComponent implements OnInit {
  readonly editando = true;
  private despesasService = inject(DespesasService);
  private cartoesService = inject(CartoesService);
  private categoriasService = inject(CategoriasService);
  private mesesService = inject(MesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);

  formulario: FormGroup;
  cartoes: Cartao[];
  categorias: Categoria[];
  meses: Mes[];
  erros: string[];
  despesaId: number;
  usuarioId: string = sessionStorage.getItem('UsuarioId') ?? '';

  ngOnInit(): void {
    this.erros = [];
    this.despesaId = this.route.snapshot.params.id;

    this.cartoesService.PegarCartoesPeloUsuarioId(this.usuarioId).subscribe((resultado) => {
      this.cartoes = resultado;
    });

    this.categoriasService.FiltrarCategoriasDespesas().subscribe((resultado) => {
      this.categorias = resultado;
    });

    this.mesesService.PegarTodos().subscribe((resultado) => {
      this.meses = resultado;
    });

    this.despesasService.PegarDespesaPeloId(this.despesaId).subscribe((resultado) => {
      this.formulario = new FormGroup({
        despesaId: new FormControl(resultado.despesaId),
        cartaoId: new FormControl(resultado.cartaoId, [Validators.required]),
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
    const despesa = { ...this.formulario.value };
    if (typeof despesa.valor === 'string') despesa.valor = despesa.valor.replace(',', '.');
    this.despesasService.AtualizarDespesa(this.despesaId, despesa).subscribe({
      next: (resultado) => {
        this.router.navigate(['despesas/listagemdespesas']);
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
    this.router.navigate(['despesas/listagemdespesas']);
  }
}
