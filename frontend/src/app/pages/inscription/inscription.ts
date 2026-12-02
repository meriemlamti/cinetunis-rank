import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { appliquerErreursApi, messageErreur } from '../../shared/validators/erreurs-formulaire';
import { champsIdentiquesValidator, motDePasseFortValidator } from '../../shared/validators/validateurs';

/**
 * Page /inscription (BF-17) : formulaire réactif avec validateurs personnalisés.
 * - motDePasseFortValidator sur le champ mot de passe (une lettre et un chiffre)
 * - champsIdentiquesValidator sur le GROUPE (mot de passe = confirmation)
 * Les erreurs renvoyées par l'API (ex. 409 « Ce pseudo est déjà pris ») s'affichent sous le bon champ.
 */
@Component({
  selector: 'app-inscription',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './inscription.html',
  styleUrl: './formulaire-auth.css',
})
export class Inscription {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly retour = input<string>();

  protected readonly form = inject(FormBuilder).nonNullable.group(
    {
      email: ['', [Validators.required, Validators.email]],
      pseudo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30), Validators.pattern(/^[A-Za-z0-9._-]+$/)]],
      motDePasse: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72), motDePasseFortValidator]],
      confirmation: ['', Validators.required],
    },
    { validators: champsIdentiquesValidator('motDePasse', 'confirmation') },
  );

  protected readonly envoiEnCours = signal(false);
  protected readonly erreurServeur = signal<string | null>(null);
  protected readonly messageErreur = messageErreur;

  /** L'erreur de confirmation est portée par le groupe, pas par le champ */
  protected confirmationDifferente(): boolean {
    return this.form.hasError('champsDifferents') && this.form.controls.confirmation.touched;
  }

  protected envoyer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, pseudo, motDePasse } = this.form.getRawValue(); // la confirmation n'est pas envoyée
    this.envoiEnCours.set(true);
    this.erreurServeur.set(null);
    this.auth.inscrire({ email, pseudo, motDePasse }).subscribe({
      next: () => this.router.navigateByUrl(this.retour() || '/'),
      error: (err) => {
        this.erreurServeur.set(appliquerErreursApi(this.form, err));
        this.envoiEnCours.set(false);
      },
    });
  }
}
