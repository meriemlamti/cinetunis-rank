import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { NotationEtoiles } from './notation-etoiles';

/** Composant hôte : on teste les étoiles comme elles sont vraiment utilisées, dans un formulaire réactif. */
@Component({
  imports: [NotationEtoiles, ReactiveFormsModule],
  template: `<app-notation-etoiles [formControl]="note" />`,
})
class HoteDeTest {
  note = new FormControl(0, { nonNullable: true, validators: [Validators.min(1)] });
}

describe('NotationEtoiles (composant)', () => {
  async function creer() {
    const fixture = TestBed.createComponent(HoteDeTest);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const etoiles = () => Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
    return { fixture, hote: fixture.componentInstance, element, etoiles };
  }

  it('affiche 5 étoiles, aucune allumée au départ', async () => {
    const { etoiles } = await creer();
    expect(etoiles().length).toBe(5);
    expect(etoiles().filter((b) => b.classList.contains('on')).length).toBe(0);
  });

  it('un clic sur la 4e étoile met la valeur 4 dans le FormControl', async () => {
    const { fixture, hote, etoiles, element } = await creer();

    etoiles()[3].click();
    await fixture.whenStable();

    expect(hote.note.value).toBe(4);
    expect(hote.note.valid).toBe(true);
    expect(hote.note.touched).toBe(true);
    expect(etoiles().filter((b) => b.classList.contains('on')).length).toBe(4);
    expect(element.querySelector('.libelle')?.textContent).toContain('Très bien');
  });

  it('affiche la valeur écrite dans le FormControl (writeValue)', async () => {
    const { fixture, hote, etoiles } = await creer();

    hote.note.setValue(2);
    await fixture.whenStable();

    expect(etoiles().filter((b) => b.classList.contains('on')).length).toBe(2);
  });

  it('les flèches du clavier changent la note', async () => {
    const { fixture, hote, element } = await creer();
    hote.note.setValue(3);
    await fixture.whenStable();

    const zone = element.querySelector('[role="slider"]') as HTMLElement;
    zone.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(hote.note.value).toBe(4);
    zone.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    zone.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(hote.note.value).toBe(2);
  });

  it('ne change pas la note quand le FormControl est désactivé', async () => {
    const { fixture, hote, etoiles } = await creer();
    hote.note.setValue(1);
    hote.note.disable();
    await fixture.whenStable();

    etoiles()[4].click();

    expect(hote.note.value).toBe(1);
  });
});
