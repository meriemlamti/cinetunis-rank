import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WatchlistService } from '../../core/services/watchlist.service';
import { CarteOeuvre } from '../../shared/components/carte-oeuvre/carte-oeuvre';

/** Page /ma-liste (BF-19), protégée par authGuard : les œuvres que je veux regarder. */
@Component({
  selector: 'app-ma-liste',
  imports: [RouterLink, DatePipe, CarteOeuvre],
  templateUrl: './ma-liste.html',
  styleUrl: './ma-liste.css',
})
export class MaListe {
  protected readonly watchlist = inject(WatchlistService);
  protected readonly erreur = signal(false);

  constructor() {
    // On recharge en arrivant sur la page pour être sûr d'avoir la dernière version
    this.watchlist.charger().subscribe({ error: () => this.erreur.set(true) });
  }

  protected retirer(oeuvreId: number): void {
    this.watchlist.retirer(oeuvreId).subscribe();
  }
}
