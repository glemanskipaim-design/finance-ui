import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AvisoService } from '../../common/aviso.service';
import { AuthService } from '../../common/auth/auth.service';
import { MATERIAL } from '../../common/material';

/** Tela de entrada: alterna entre "Entrar" e "Criar conta". */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, ...MATERIAL],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly aviso = inject(AvisoService);
  private readonly router = inject(Router);

  readonly modoCadastro = signal(false);

  readonly form = new FormGroup({
    nome: new FormControl('', { nonNullable: true }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    senha: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
  });

  alternarModo(): void {
    this.modoCadastro.update((cadastro) => !cadastro);
    // O nome só é obrigatório no cadastro.
    this.form.controls.nome.setValidators(this.modoCadastro() ? [Validators.required] : []);
    this.form.controls.nome.updateValueAndValidity();
  }

  enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nome, email, senha } = this.form.getRawValue();
    const requisicao = this.modoCadastro()
      ? this.auth.registrar(nome, email, senha)
      : this.auth.login(email, senha);

    requisicao.subscribe({
      next: () => this.router.navigate(['/']),
      error: (erro) => this.aviso.erro(erro),
    });
  }
}
