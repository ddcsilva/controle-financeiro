import { mensagensDeErro } from 'src/app/services/erros';
import { iniciarSessao } from 'src/app/services/sessao.interceptor';
import { DadosRegistro } from './../../../../models/DadosRegistro';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UsuariosService } from './../../../../services/usuarios.service';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';

import { CampoComponent, ErrosComponent } from 'src/app/components/ui/formulario';
import { NgxMaskDirective } from 'ngx-mask';
import { IconComponent } from 'src/app/components/ui/icon';
import { AcessoComponent } from 'src/app/components/ui/acesso';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-registrar-usuario',
  templateUrl: './registrar-usuario.component.html',
  imports: [
    ReactiveFormsModule,
    CampoComponent,
    ErrosComponent,
    IconComponent,
    AcessoComponent,
    RouterLink,
    NgxMaskDirective,
  ],
})
export class RegistrarUsuarioComponent implements OnInit {
  mostrarSenha = false;
  private usuariosService = inject(UsuariosService);
  private router = inject(Router);

  formulario: FormGroup;
  foto: string | null = null;
  erros: string[];

  ngOnInit(): void {
    this.erros = [];

    this.formulario = new FormGroup({
      nomeusuario: new FormControl(null, [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(50),
      ]),
      cpf: new FormControl(null, [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(20),
      ]),
      profissao: new FormControl(null, [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(30),
      ]),
      foto: new FormControl(null, [Validators.required]),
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

  SelecionarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.foto = null;
    this.erros = [];
    const arquivo = input.files?.[0];
    if (!arquivo) return;
    if (arquivo.size > 2 * 1024 * 1024) {
      this.erros = ['Escolha uma foto de até 2 MB.'];
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (input.files?.[0] !== arquivo) return;
      const url = reader.result as string;
      this.foto = url.split(',')[1];
    };
    reader.readAsDataURL(arquivo);
  }

  EnviarFormulario(): void {
    if (!this.foto || this.formulario.invalid) return;
    this.erros = [];
    const dadosRegistro: DadosRegistro = { ...this.formulario.value, foto: this.foto };
    this.usuariosService.RegistrarUsuario(dadosRegistro).subscribe({
      next: (dados) => {
        iniciarSessao(dados);
        this.router.navigate(['/dashboard/index']);
      },
      error: (erro) => {
        this.erros = mensagensDeErro(erro);
      },
    });
  }
}
