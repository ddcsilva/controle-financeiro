import { map, of, switchMap } from 'rxjs';
import { mensagensDeErro } from 'src/app/services/erros';
import { AtualizarUsuario } from './../../../models/AtualizarUsuario';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UsuariosService } from './../../../services/usuarios.service';
import { Router } from '@angular/router';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatDivider } from '@angular/material/divider';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from '@angular/material/card';
import { MatFormField, MatLabel, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { NgxMaskDirective } from 'ngx-mask';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-atualizar-usuario',
  templateUrl: './atualizar-usuario.component.html',
  styleUrls: ['./atualizar-usuario.component.css'],
  imports: [
    MatProgressBar,
    MatDivider,
    ReactiveFormsModule,
    MatButton,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    MatFormField,
    MatLabel,
    MatInput,
    MatError,
    NgxMaskDirective,
  ],
})
export class AtualizarUsuarioComponent implements OnInit {
  private router = inject(Router);
  private usuariosService = inject(UsuariosService);
  private snackBar = inject(MatSnackBar);

  formulario: FormGroup;
  usuarioId: string = sessionStorage.getItem('UsuarioId') ?? '';
  emailUsuario: string;
  urlFoto: string;
  foto: File | null = null;
  fotoAnterior: string;
  erros: string[];

  ngOnInit(): void {
    this.erros = [];
    this.usuariosService.PegarUsuarioPeloId(this.usuarioId).subscribe((resultado) => {
      this.emailUsuario = resultado.email;
      this.fotoAnterior = resultado.foto;
      this.urlFoto = 'data:image/png;base64,' + resultado.foto;

      this.formulario = new FormGroup({
        id: new FormControl(resultado.id),
        username: new FormControl(resultado.userName, [
          Validators.required,
          Validators.minLength(6),
          Validators.maxLength(50),
        ]),
        email: new FormControl(resultado.email, [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(50),
          Validators.email,
        ]),
        cpf: new FormControl(resultado.cpf, [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(20),
        ]),
        profissao: new FormControl(resultado.profissao, [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(30),
        ]),
        foto: new FormControl(null),
      });
    });
  }

  get propriedade() {
    return this.formulario.controls;
  }

  SelecionarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const arquivo: File | undefined = input.files?.[0];
    if (!arquivo) return;
    this.foto = arquivo;
    const reader = new FileReader();
    reader.onload = () => {
      if (this.foto === arquivo) this.urlFoto = reader.result as string;
    };
    reader.readAsDataURL(arquivo);
  }

  EnviarFormulario(): void {
    if (this.formulario.invalid) return;
    this.erros = [];
    const dados = this.formulario.value;
    const foto = this.foto ? this.enviarFoto(this.foto) : of(this.fotoAnterior);
    foto
      .pipe(
        switchMap((imagem) => {
          const usuario: AtualizarUsuario = {
            id: dados.id,
            userName: dados.username,
            cpf: dados.cpf,
            email: dados.email,
            profissao: dados.profissao,
            foto: imagem,
          };
          return this.usuariosService.AtualizarUsuario(usuario);
        }),
      )
      .subscribe({
        next: ({ mensagem }) => {
          sessionStorage.setItem('EmailUsuarioLogado', dados.email);
          this.router.navigate(['/dashboard/index']);
          this.snackBar.open(mensagem, undefined, {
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

  private enviarFoto(arquivo: File) {
    const formData = new FormData();
    formData.append('file', arquivo, arquivo.name);
    return this.usuariosService.SalvarFoto(formData).pipe(map((resultado) => resultado.foto));
  }

  Voltar(): void {
    this.router.navigate(['/dashboard/index']);
  }
}
