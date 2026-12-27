import { mensagensDeErro } from 'src/app/services/erros';
import { iniciarSessao } from 'src/app/services/sessao.interceptor';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UsuariosService } from './../../../../services/usuarios.service';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';

import { CampoComponent, ErrosComponent } from 'src/app/components/ui/formulario';
import { IconComponent } from 'src/app/components/ui/icon';
import { AcessoComponent } from 'src/app/components/ui/acesso';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-login-usuario',
  templateUrl: './login-usuario.component.html',
  imports: [
    ReactiveFormsModule,
    CampoComponent,
    ErrosComponent,
    IconComponent,
    AcessoComponent,
    RouterLink,
  ],
})
export class LoginUsuarioComponent implements OnInit {
  mostrarSenha = false;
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
