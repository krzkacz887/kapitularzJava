import { Component, Output, EventEmitter, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Api, Zadanie, Proba } from './services/api';

@Component({
  selector: 'app-lista-zadan',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="section-card">
      <div class="zadan-header">
        <h3>Przeglądanie zadań w bazie</h3>
        <span class="badge-count">znaleziono: {{ filtrowaneZadania.length }}</span>
      </div>

      <!-- PASEK FILTRÓW I WYSZUKIWARKI -->
      <div class="filters-grid">
        <div class="form-group search-group">
          <input
            type="text"
            class="form-control"
            placeholder="Szukaj w treści zadania..."
            [(ngModel)]="szukanyTekst"
          />
        </div>

        <div class="form-group">
          <select class="form-control" [(ngModel)]="wybranaKategoria">
            <option value="">Wszystkie kategorie</option>
            <option *ngFor="let kat of dostepneKategorie" [value]="kat">{{ kat }}</option>
          </select>
        </div>

        <div class="form-group">
          <select class="form-control" [(ngModel)]="wybranyStopien">
            <option value="">Wszystkie stopnie</option>
            <option *ngFor="let stopien of dostepneStopnie" [value]="stopien">{{ stopien }}</option>
          </select>
        </div>
      </div>

      <!-- LISTA ZADAŃ -->
      <div *ngIf="filtrowaneZadania.length > 0; else brakZadan" class="zadania-list">
        <div *ngFor="let zadanie of filtrowaneZadania" class="zadanie-card">

          <!-- LEWA STRONA: TREŚĆ I TAGI -->
          <div class="zadanie-content">
            <p class="zadanie-tresc">{{ zadanie.tresc }}</p>

            <div class="tags-container">
              <span class="tag tag-kategoria" *ngIf="zadanie.kategoria">
                {{ zadanie.kategoria }}
              </span>
              <span class="tag tag-stopien" *ngIf="zadanie.stopien">
                {{ zadanie.stopien }}
              </span>
            </div>
          </div>

          <!-- PRAWA STRONA: FLOATING PRZYCISK / FORMULARZ -->
          <div class="zadanie-actions">
            <button
              *ngIf="aktywneZadanieId !== zadanie.id"
              (click)="otworzFormularz(zadanie.id)"
              class="btn btn-primary btn-sm">
              + Przypisz zadanie
            </button>

            <div *ngIf="aktywneZadanieId === zadanie.id" class="formularz-floating-box">
              <div class="form-group mb-2">
                <label>Wybierz próbę:</label>
                <select [(ngModel)]="wybranaProbaId" class="form-control">
                  <option [ngValue]="null" disabled>Wybierz podopiecznego</option>
                  <option *ngFor="let proba of dostepneProby" [value]="proba.id">
                    {{ proba.uzytkownik?.imie }} {{ proba.uzytkownik?.nazwisko }} ({{ proba.stopien }})
                  </option>
                </select>
              </div>

              <div class="form-actions-right">
                <button
                  (click)="dodajDoProby(zadanie.id)"
                  [disabled]="!wybranaProbaId"
                  class="btn btn-success btn-sm">
                  Dodaj
                </button>
                <button
                  (click)="resetujFormularz()"
                  class="btn btn-secondary btn-sm">
                  Anuluj
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      <ng-template #brakZadan>
        <div class="empty-state">
          <p class="text-muted">Brak zadań spełniających podane kryteria.</p>
        </div>
      </ng-template>
    </div>
  `,
  styleUrl: 'style.css'
})
export class listaZadanComponent implements OnInit {
  @Output() odswiez = new EventEmitter<void>();

  wszystkieZadania: Zadanie[] = [];
  dostepneProby: Proba[] = [];

  szukanyTekst: string = '';
  wybranaKategoria: string = '';
  wybranyStopien: string = '';

  dostepneKategorie: string[] = [];
  dostepneStopnie: string[] = [];

  aktywneZadanieId: number | null = null;
  wybranaProbaId: number | null = null;

  constructor(
    private apiService: Api,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.odswiezZadania();
    this.pobierzProby();
  }

  odswiezZadania(): void {
    this.apiService.wszystkieZadania().subscribe({
      next: (dane: Zadanie[]) => {
        this.wszystkieZadania = dane || [];
        this.wyciagnijOpcjeFiltrow();
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Błąd pobierania listy zadań:', err)
    });
  }

  pobierzProby(): void {
    this.apiService.getAllProby().subscribe({
      next: (proby: Proba[]) => {
        this.dostepneProby = proby || [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Błąd pobierania prób:', err)
    });
  }

  private wyciagnijOpcjeFiltrow(): void {
    const katSet = new Set<string>();
    const stopSet = new Set<string>();

    this.wszystkieZadania.forEach(z => {
      if (z.kategoria) katSet.add(z.kategoria);
      if (z.stopien) stopSet.add(z.stopien);
    });

    this.dostepneKategorie = Array.from(katSet);
    this.dostepneStopnie = Array.from(stopSet);
  }

  get filtrowaneZadania(): Zadanie[] {
    return this.wszystkieZadania.filter(zadanie => {
      const pasujeTekst = !this.szukanyTekst.trim() ||
        zadanie.tresc?.toLowerCase().includes(this.szukanyTekst.toLowerCase());

      const pasujeKategoria = !this.wybranaKategoria ||
        zadanie.kategoria === this.wybranaKategoria;

      const pasujeStopien = !this.wybranyStopien ||
        zadanie.stopien === this.wybranyStopien;

      return pasujeTekst && pasujeKategoria && pasujeStopien;
    });
  }

  otworzFormularz(zadanieId: number): void {
    this.aktywneZadanieId = zadanieId;
    this.wybranaProbaId = null;
  }

  resetujFormularz(): void {
    this.aktywneZadanieId = null;
    this.wybranaProbaId = null;
  }

  dodajDoProby(zadanieId: number): void {
    if (!this.wybranaProbaId) return;

    this.apiService.addZadanieToProba(this.wybranaProbaId, zadanieId).subscribe({
      next: () => {
        this.resetujFormularz();
        this.odswiez.emit();
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Błąd podczas przypisywania zadania do próby:', err)
    });
  }
}
