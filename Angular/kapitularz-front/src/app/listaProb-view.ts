import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProbaViewComponent } from './proba-view';

@Component({
  selector: 'app-lista-prob',
  standalone: true,
  imports: [CommonModule, ProbaViewComponent],
  template: `
    <div class="section-card">
      <h3>Moi Podopieczni</h3>

      <div *ngIf="podopieczni && podopieczni.length > 0; else brakPodopiecznych">
        <div *ngFor="let harcerz of podopieczni" class="basic-module-box">

          <div class="basic-module-header" (click)="toggleRozwiniecie(harcerz.id)">
            <h4>
              <span class="arrow">{{ czyRozwiniety(harcerz.id) ? '▼' : '▶' }}</span>
              {{ harcerz.imie }} {{ harcerz.nazwisko }} ({{ harcerz.stopien || 'Brak stopnia' }})
            </h4>
            <span class="badge" *ngIf="harcerz.proba; else brakBadge">
              {{ harcerz.proba.stopien || 'W trakcie' }}
            </span>
            <ng-template #brakBadge>
              <span class="badge badge-muted">Brak próby</span>
            </ng-template>
          </div>

          <div class="basic-module-content" *ngIf="czyRozwiniety(harcerz.id)">
            <app-proba-view
              *ngIf="harcerz.proba; else brakProby"
              [proba]="harcerz.proba"
              [rolaUzytkownika]="rolaOpiekuna"
              (odswiez)="odswiez.emit()">
            </app-proba-view>

            <ng-template #brakProby>
              <p class="text-muted">Brak aktywnej próby dla tego harcerza.</p>
            </ng-template>
          </div>

        </div>
      </div>

      <ng-template #brakPodopiecznych>
        <p class="text-muted">Nie masz jeszcze przypisanych podopiecznych.</p>
      </ng-template>
    </div>
  `,
  styleUrl: 'style.css'
})
export class ListaPodopiecznychComponent {
  @Input() podopieczni: any[] = [];
  @Input() rolaOpiekuna?: string;
  @Output() odswiez = new EventEmitter<void>();

  rozwinieciHarcerzeIds = new Set<number>();

  toggleRozwiniecie(id: number): void {
    if (this.rozwinieciHarcerzeIds.has(id)) {
      this.rozwinieciHarcerzeIds.delete(id);
    } else {
      this.rozwinieciHarcerzeIds.add(id);
    }
  }

  czyRozwiniety(id: number): boolean {
    return this.rozwinieciHarcerzeIds.has(id);
  }
}
