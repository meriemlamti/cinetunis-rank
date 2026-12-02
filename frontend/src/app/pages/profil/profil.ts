import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/services/auth.service';
import { EtoilesPipe } from '../../shared/pipes/etoiles.pipe';
import { LibellePipe } from '../../shared/pipes/libelle.pipe';

/** Page /profil (BF-20), protégée par authGuard : mes informations et mes avis. */
@Component({
  selector: 'app-profil',
  imports: [RouterLink, DatePipe, EtoilesPipe, LibellePipe],
  templateUrl: './profil.html',
  styleUrl: './profil.css',
})
export class Profil {
  protected readonly auth = inject(AuthService);

  protected readonly profil = rxResource({ stream: () => this.auth.profil() });
}
