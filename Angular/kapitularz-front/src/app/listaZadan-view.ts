import {Component, Input, Output, EventEmitter, ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { App } from './app';
import {Api, Zadanie} from './services/api';

@Component({
  selector: 'app-lista-zadan',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="section-card">
    <h3>Przeglądanie zadań</h3>

    <div *ngIf="wszystkieZadania && wszystkieZadania.length>0; else brakZadan">
      <div *ngFor="let zadanie of wszystkieZadania" class="podopieczny-box">
        <p class="podopieczny-header" *ngIf="zadanie.tresc">
          {{ zadanie.tresc }}
        </p>

        <div class="zadanie-meta" *ngIf="zadanie.kategoria">
          <span>Kategoria: {{ zadanie.kategoria }}, Stopien: {{zadanie.stopien}}</span>
        </div>
      </div>
    </div>
    <ng-template #brakZadan>
      <p class="text-muted">Nie ma zadań w bazie.</p>
    </ng-template>
  </div>
  `,
  styleUrl: 'style.css'
})
export class listaZadanComponent{
  @Output() odswiez= new EventEmitter;

  wszystkieZadania: Zadanie[] = [];

  constructor(
    private apiService: Api,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.odswiezZadania();
  }

  odswiezZadania(): void{
    this.apiService.wszystkieZadania().subscribe({
      next: (dane: Zadanie[])=>{
        this.wszystkieZadania = dane || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Błąd pobierania listy zadań:', err);
      }
    });
  }

}
