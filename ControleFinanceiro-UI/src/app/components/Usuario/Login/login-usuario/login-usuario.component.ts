import { mensagensDeErro } from 'src/app/services/erros';
import { iniciarSessao } from 'src/app/services/sessao.interceptor';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UsuariosService } from './../../../../services/usuarios.service';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatDivider } from '@angular/material/divider';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from '@angular/material/card';
import { MatFormField, MatLabel, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton } from '@angular/material/button';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-login-usuario',
  templateUrl: './login-usuario.component.html',
  styleUrls: ['./login-usuario.component.css'],
  imports: [
    MatDivider,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatInput,
    MatError,
    MatButton,
    RouterLink,
  ],
})
export class LoginUsuarioComponent implements OnInit {
  private usuariosService = inject(UsuariosService);
  private router = inject(Router);

  formulario: FormGroup;
  erros: string[];

  ngOnInit(): void {
    this.erros = [];

    this.formulario = new FormGroup({
      email: new FormControl(null, [
        Validators.required,
        Validators.email,
        Validators.minLength(10),
        Validators.maxLength(50),
      ]),
      senha: new FormControl(null, [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(50),
      ]),
    });
  }

  get propriedade() {
    return this.formulario.controls;
  }

  EnviarFormulario(): void {
    this.erros = [];
    const dadosLogin = this.formulario.value;

    this.usuariosService.LogarUsuario(dadosLogin).subscribe({
      next: (resultado) => {
        iniciarSessao(resultado);
        this.router.navigate(['/dashboard/index']);
      },
      error: (erro) => {
        this.erros = mensagensDeErro(erro);
      },
    });
  }
}
