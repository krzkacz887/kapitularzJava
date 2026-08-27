import { Component, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Proba, ZadanieNaKarcie, Api } from './services/api';
import {switchMap} from 'rxjs';

@Component({
  selector: 'app-proba-view',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './proba-view.html',
  styleUrl: 'style.css'
})
export class ProbaViewComponent{
  @Input() proba!: Proba;
  @Input() rolaUzytkownika?: string;
  @Output() odswiez= new EventEmitter<void>();
  pokazFormularzNowegoZadania = false;
  noweZadanie = {
    tresc: '',
    kategoria: 'Ogólne'
  };
  kategorieZadan: string[] = [
    'Sprawności',
    'Służba',
    'Wyczyn',
    'Samorozwój',
    'Duchowość',
    'Techniki harcerskie',
    'Praca z drużyną/zastępem',
    'Inne'
  ];


  constructor(private apiService: Api, private cdr: ChangeDetectorRef) {}

  get czyMozeZaliczac(): boolean {
    return this.rolaUzytkownika === 'OPIEKUN' || this.rolaUzytkownika === 'ADMIN';
  }

  zaliczZadanie(zadanieNaKarcie: ZadanieNaKarcie, nowyStan: string): void {
    if (!this.proba?.id || !zadanieNaKarcie.id) return;

    this.apiService.zmienStanZadania(this.proba.id, zadanieNaKarcie.id, nowyStan, zadanieNaKarcie.komentarz).subscribe({
      next: (zaktualizowane) => {
        zadanieNaKarcie.stan = zaktualizowane.stan;
        zadanieNaKarcie.komentarz = zaktualizowane.komentarz;

        if (this.proba.zadaniaNaKarcie) {
          this.proba.zadaniaNaKarcie = [...this.proba.zadaniaNaKarcie];
        }

        this.odswiez.emit();
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Błąd podczas zmiany stanu zadania:', err)
    });
  }

  // Sprawdza, czy WSZYSTKIE zadania mają stan 'ZALICZONE'
  czyWszystkieZaliczone(): boolean {
    if (!this.proba?.zadaniaNaKarcie || this.proba.zadaniaNaKarcie.length === 0) {
      return false;
    }
    return this.proba.zadaniaNaKarcie.every(z => z.stan === 'ZALICZONE');
  }

  pobierzZaliczoneZadaniaCount(): number {
    if (!this.proba?.zadaniaNaKarcie) return 0;
    return this.proba.zadaniaNaKarcie.filter(z => z.stan === 'ZALICZONE').length;
  }

  obliczProcentPostepu(): number {
    if (!this.proba?.zadaniaNaKarcie || this.proba.zadaniaNaKarcie.length === 0) return 0;
    const zaliczone = this.pobierzZaliczoneZadaniaCount();
    return Math.round((zaliczone / this.proba.zadaniaNaKarcie.length) * 100);
  }

  zamknijProbe(): void {
    if (!this.proba?.id || !this.proba?.uzytkownik?.id || !this.proba?.stopien) {
      alert('Brak wymaganych danych próby lub użytkownika.');
      return;
    }

    if (!this.czyWszystkieZaliczone()) {
      alert('Nie wszystkie zadania zostały zaliczone!');
      return;
    }

    const potw = confirm(`Czy na pewno chcesz zamknąć tę próbę?\nUżytkownik otrzyma nowy stopień: "${this.proba.stopien}", a próba zostanie usunięta.`);

    if (potw) {
      const uzytkownikId = this.proba.uzytkownik.id;
      const nowyStopien = this.proba.stopien;
      const probaId = this.proba.id;
      // 1. Zmień stopień użytkownika
      this.apiService.zmienStopienUzytkownika(uzytkownikId, nowyStopien).pipe(
        // 2. Po sukcesie wykonaj usuwanie próby
        switchMap(() => this.apiService.deleteProbaById(probaId))
      ).subscribe({
        next: () => {
          alert(`Próba została zamknięta. Nadano nowy stopień: ${nowyStopien}`);
          this.odswiez.emit();
        },
        error: (err) => {
          console.error('Błąd podczas zamykania próby:', err);
          alert('Nie udało się zamknąć próby i zaktualizować stopnia.');
        }
      });
    }
  }
  otworzFormularz(): void {
    this.pokazFormularzNowegoZadania = true;
  }
  resetujFormularz(): void {
    this.pokazFormularzNowegoZadania = false;
    this.noweZadanie = {
      tresc: '',
      kategoria: 'Ogólne'
    };
  }

  stworzIDodajZadanie(): void {
    if (!this.proba?.id || !this.noweZadanie.tresc.trim()) return;

    const zadanieDto = {
      tresc: this.noweZadanie.tresc,
      kategoria: this.noweZadanie.kategoria,
      stopien: this.proba.stopien || 'HO'
    };

    this.apiService.createAndAddZadanie(this.proba.id, zadanieDto).subscribe({
      next: (noweZadanieNaKarcie) => {
        if (!this.proba.zadaniaNaKarcie) {
          this.proba.zadaniaNaKarcie = [];
        }
        // Dodajemy nowe zadanie do listy i wymuszamy odświeżenie widoku
        this.proba.zadaniaNaKarcie = [...this.proba.zadaniaNaKarcie, noweZadanieNaKarcie];

        this.resetujFormularz();
        this.odswiez.emit();
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Błąd podczas dodawania zadania:', err);
        alert('Nie udało się utworzyć i dodać zadania.');
      }
    });
  }
}

