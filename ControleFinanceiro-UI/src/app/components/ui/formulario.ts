import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { IconComponent, IconName } from './icon';

@Component({
  selector: 'app-erros',
  template: ` @if (erros().length) {
    <div role="alert" class="errors">
      <app-icon name="circleAlert" />
      <div>
        @for (erro of erros(); track $index) {
          <div>{{ erro }}</div>
        }
      </div>
    </div>
  }`,
  imports: [IconComponent],
})
export class ErrosComponent {
  readonly erros = input.required<string[]>();
}

@Component({
  selector: 'app-campo',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <label [id]="campo() + '-label'" [attr.for]="campo()">{{ rotulo() }}</label>
    <div class="input-shell" [class.invalid]="controle().touched && controle().invalid">
      <ng-content />
    </div>
    @if (controle().touched && controle().invalid) {
      <span role="alert" class="validation" [id]="campo() + '-erro'">
        @if (controle().hasError('required')) {
          Preencha este campo.
        } @else if (controle().hasError('email')) {
          Informe um e-mail válido.
        } @else if (controle().hasError('minlength')) {
          Use pelo menos {{ controle().getError('minlength').requiredLength }} caracteres.
        } @else if (controle().hasError('maxlength')) {
          Use até {{ controle().getError('maxlength').requiredLength }} caracteres.
        } @else {
          Confira o formato do campo.
        }
      </span>
    }
  `,
})
export class CampoComponent {
  readonly campo = input.required<string>();
  readonly rotulo = input.required<string>();
  readonly controle = input.required<AbstractControl>();
}

@Component({
  selector: 'app-editor',
  imports: [IconComponent, ErrosComponent],
  template: ` <div class="editor">
    <div class="page-title">
      <div>
        <h1>{{ titulo() }}</h1>
        <p>{{ detalhe() }}</p>
      </div>
    </div>
    <div class="surface editor-paper">
      <div class="editor-title">
        <span class="icon-box"><app-icon [name]="icone()" /></span>
        <h2>{{ secao() }}</h2>
      </div>
      <app-erros [erros]="erros()" />
      <div class="fields"><ng-content /></div>
      <footer>
        <button class="btn" type="button" (click)="voltar.emit()">Voltar</button>
        <button class="btn primary" type="submit" [disabled]="invalido()">
          <app-icon name="check" [size]="18" />Salvar
        </button>
      </footer>
    </div>
  </div>`,
})
export class EditorComponent {
  readonly titulo = input.required<string>();
  readonly detalhe = input.required<string>();
  readonly secao = input.required<string>();
  readonly icone = input.required<IconName>();
  readonly erros = input.required<string[]>();
  readonly invalido = input.required<boolean>();
  readonly voltar = output<void>();
}
