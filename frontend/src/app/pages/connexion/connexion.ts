import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { appliquerErreursApi, messageErreur } from '../../shared/validators/erreurs-formulaire';

/** Page /connexion (BF-17) : formulaire réactif email + mot de passe. */
@Component({
  selector: 'app-connexion',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './connexion.html',
  styleUrl: '../inscription/formulaire-auth.css',
})
export class Connexion {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** ?retour=/profil : page où revenir après la connexion (mise par les guards) */
  readonly retour = input<string>();
  /** ?expire=1 : la session précédente a expiré */
  readonly expire = input<string>();

  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required],
  });

  protected readonly envoiEnCours = signal(false);
  protected readonly erreurServeur = signal<string | null>(null);
  protected readonly messageErreur = messageErreur;

  protected envoyer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.envoiEnCours.set(true);
    this.erreurServeur.set(null);
    this.auth.connecter(this.form.getRawValue()).subscribe({
      next: () => this.router.navigateByUrl(this.retour() || '/'),
      error: (err) => {
        this.erreurServeur.set(appliquerErreursApi(this.form, err));
        this.envoiEnCours.set(false);
      },
    });
  }
}
