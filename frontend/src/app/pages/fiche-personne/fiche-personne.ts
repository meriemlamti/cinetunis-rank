import { Component, computed, effect, inject, input, numberAttribute } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { valeurSure } from '../../core/resource';
import { PersonneService } from '../../core/services/personne.service';
import { CarteOeuvre } from '../../shared/components/carte-oeuvre/carte-oeuvre';
import { LibellePipe } from '../../shared/pipes/libelle.pipe';

/** Fiche d'un réalisateur ou d'un acteur avec sa filmographie : /personnes/:id */
@Component({
  selector: 'app-fiche-personne',
  imports: [RouterLink, DatePipe, CarteOeuvre, LibellePipe],
  templateUrl: './fiche-personne.html',
  styleUrl: './fiche-personne.css',
})
export class FichePersonne {
  private readonly personneService = inject(PersonneService);

  readonly id = input.required({ transform: numberAttribute });

  protected readonly personne = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) => this.personneService.obtenir(id),
  });

  protected readonly initiales = computed(() => {
    const p = valeurSure(this.personne);
    return p ? p.prenom.charAt(0) + p.nom.charAt(0) : '';
  });

  constructor() {
    const titre = inject(Title);
    effect(() => {
      const p = valeurSure(this.personne);
      if (p) titre.setTitle(`${p.prenom} ${p.nom} – CinéTunis Rank`);
    });
  }
}
