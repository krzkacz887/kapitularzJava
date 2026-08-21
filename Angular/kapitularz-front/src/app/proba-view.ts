import { Component, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Proba, ZadanieNaKarcie, Api } from './services/api';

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
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Błąd podczas zmiany stanu zadania:', err)
    });
  }
}

