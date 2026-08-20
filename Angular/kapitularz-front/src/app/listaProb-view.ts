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
        <div *ngFor="let harcerz of podopieczni" class="podopieczny-box">
          <h4>{{ harcerz.imie }} {{ harcerz.nazwisko }} ({{ harcerz.stopien || 'Brak stopnia' }})</h4>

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
      <ng-template #brakPodopiecznych>
        <p class="text-muted">Nie masz jeszcze przypisanych podopiecznych.</p>
      </ng-template>
    </div>
  `
})
export class ListaPodopiecznychComponent {
  @Input() podopieczni: any[] = [];
  @Input() rolaOpiekuna?: string;
  @Output() odswiez = new EventEmitter<void>();
}
