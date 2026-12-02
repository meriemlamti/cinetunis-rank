import { Component, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { WatchlistService } from '../../core/services/watchlist.service';

/** Barre de navigation fixe en haut de toutes les pages. */
@Component({
  selector: 'app-en-tete',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './en-tete.html',
  styleUrl: './en-tete.css',
})
export class EnTete {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  /** Injecté ici aussi : la watchlist se charge dès la connexion, et le compteur du menu se met à jour seul */
  protected readonly watchlist = inject(WatchlistService);

  /** Devient vrai quand on a défilé : la barre passe d'un dégradé à un fond opaque */
  protected readonly opaque = signal(false);

  @HostListener('window:scroll')
  protected surDefilement(): void {
    this.opaque.set(window.scrollY > 60);
  }

  /** Recherche : on ouvre le catalogue avec ?q=… */
  protected rechercher(texte: string): void {
    const q = texte.trim();
    this.router.navigate(['/catalogue'], { queryParams: q ? { q } : {} });
  }
}
