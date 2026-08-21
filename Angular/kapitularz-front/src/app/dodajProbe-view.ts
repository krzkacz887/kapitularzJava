import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Uzytkownik, Api, CreateProbaDto } from './services/api';

@Component({
  selector: 'app-dodaj-probe',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="section-card">
      <h3>Otwórz nową próbę</h3>

      <div *ngIf="komunikatSukcesu" class="alert alert-success">
        {{ komunikatSukcesu }}
      </div>
      <div *ngIf="komunikatBledow" class="alert alert-danger">
        {{ komunikatBledow }}
      </div>

      <form (ngSubmit)="stworzProbe()">
        <!-- Wybór użytkownika -->
        <div class="form-group">
          <label for="uzytkownik">Wybierz użytkownika:</label>
          <select [(ngModel)]="formularz.uzytkownikId" name="uzytkownikId" id="uzytkownik" class="form-control" required>
            <option [ngValue]="null" disabled selected>-- Wybierz użytkownika --</option>
            <option *ngFor="let user of uzytkownicy" [ngValue]="user.id">
              {{ user.imie }} {{ user.nazwisko }} ({{ user.login }}) - {{ user.rola }}
            </option>
          </select>
        </div>

        <!-- Wybór stopnia -->
        <div class="form-group">
          <label for="stopien">Stopień próby:</label>
          <select [(ngModel)]="formularz.stopien" name="stopien" id="stopien" class="form-control" required>
            <option value="" disabled selected>-- Wybierz stopień --</option>
            <option value="Młodzik/Ochotniczka">Młodzik / Ochotniczka</option>
            <option value="Wywiadowca/Tropicielka">Wywiadowca / Tropicielka</option>
            <option value="Ćwik/Pionierka">Ćwik / Pionierka</option>
            <option value="HO">HO</option>
            <option value="HR">HR</option>
          </select>
        </div>

        <!-- Data otwarcia -->
        <div class="form-group">
          <label for="dataOtwarcia">Data otwarcia:</label>
          <input type="date" [(ngModel)]="formularz.dataOtwarcia" name="dataOtwarcia" id="dataOtwarcia" class="form-control" required />
        </div>

        <button type="submit" class="btn btn-primary">Otwórz próbę</button>
      </form>
    </div>
  `,
  styleUrl: 'style.css'
})
export class DodajProbeComponent implements OnInit {
  @Input() opiekunId!: number;
  @Output() poDodaniu = new EventEmitter<void>();

  uzytkownicy: Uzytkownik[] = [];
  formularz = this.pustyFormularz();
  komunikatSukcesu: string = '';
  komunikatBledow: string = '';

  constructor(private apiService: Api) {}

  ngOnInit() {
    this.pobierzUzytkownikow();
  }

  pobierzUzytkownikow(): void {
    this.apiService.wszyscyUzytkownicy().subscribe({
      next: (lista) => {
        this.uzytkownicy = lista;
      },
      error: (err) => console.error('Błąd pobierania użytkowników:', err)
    });
  }

  stworzProbe(): void {
    if (!this.formularz.uzytkownikId || !this.formularz.stopien) {
      this.komunikatBledow = 'Wybierz użytkownika oraz stopień.';
      return;
    }

    if (!this.opiekunId) {
      this.komunikatBledow = 'Błąd: Nie przekazano ID opiekuna (opiekunId).';
      return;
    }

    this.komunikatSukcesu = '';
    this.komunikatBledow = '';

    const payload: CreateProbaDto = {
      uzytkownikId: this.formularz.uzytkownikId,
      autorProbyId: this.opiekunId,
      stopien: this.formularz.stopien,
      dataOtwarcia: this.formularz.dataOtwarcia
    };

    this.apiService.createProba(payload).subscribe({
      next: () => {
        this.komunikatSukcesu = 'Pomyślnie otwarto nową próbę!';
        this.formularz = this.pustyFormularz();
        this.poDodaniu.emit();
      },
      error: (err) => {
        console.error('Błąd podczas tworzenia próby:', err);
        if (err.status === 500) {
          this.komunikatBledow = 'Użytkownik posiada już otwartą próbę.';
        } else {
          this.komunikatBledow = err.error?.message || 'Nie udało się dodać próby.';
        }
      }
    });
  }

  private pustyFormularz() {
    return {
      uzytkownikId: null as number | null,
      stopien: '',
      dataOtwarcia: new Date().toISOString().split('T')[0]
    };
  }
}
