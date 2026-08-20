import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Api, CreateUzytkownikDto } from './services/api';

@Component({
  selector: 'app-dodaj-podopiecznego',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="section-card">
      <h3>Utwórz nowego podopiecznego</h3>
      <form (ngSubmit)="stworzUzytkownika()">
        <div class="form-group">
          <input type="text" [(ngModel)]="formularz.imie" name="imie" placeholder="Imię" class="form-control" required />
        </div>
        <div class="form-group">
          <input type="text" [(ngModel)]="formularz.nazwisko" name="nazwisko" placeholder="Nazwisko" class="form-control" required />
        </div>
        <div class="form-group">
          <input type="text" [(ngModel)]="formularz.login" name="login" placeholder="Login" class="form-control" required />
        </div>
        <div class="form-group">
          <input type="password" [(ngModel)]="formularz.haslo" name="haslo" placeholder="Hasło" class="form-control" required />
        </div>
        <div class="form-group" *ngIf="zalogowanyRola === 'ADMIN'">
          <label for="rola">Rola w systemie:</label>
          <select [(ngModel)]="formularz.rola" name="rola" id="rola" class="form-control" required>
            <option value="USER">Użytkownik</option>
            <option value="OPIEKUN">Opiekun</option>
          </select>
        </div>
        <div class="form-group">
          <select [(ngModel)]="formularz.stopien" name="stopien" class="form-control" required>
            <option value="" disabled selected>Wybierz stopień</option>
            <option value="Młodzik">Młodzik</option>
            <option value="Wywiadowca">Wywiadowca</option>
            <option value="Ćwik">Ćwik</option>
            <option value="HO">HO</option>
            <option value="HR">HR</option>
          </select>
        </div>

        <button type="submit" class="btn btn-success">Dodaj</button>
      </form>
    </div>
  `
})
export class DodajPodopiecznegoComponent {
  @Input() opiekunId!: number;
  @Input() zalogowanyRola: string = 'OPIEKUN';
  @Output() poDodaniu = new EventEmitter<void>();

  formularz: CreateUzytkownikDto = this.pustyFormularz();

  constructor(private apiService: Api) {}

  stworzUzytkownika(): void {
    const payload: CreateUzytkownikDto = {
      ...this.formularz,
      opiekunId: this.opiekunId
    };

    this.apiService.createUzytkownik(payload).subscribe({
      next: () => {
        this.formularz = this.pustyFormularz();
        this.poDodaniu.emit();
      },
      error: (err) => console.error('Błąd podczas dodawania podopiecznego:', err)
    });
  }

  private pustyFormularz(): CreateUzytkownikDto {
    return {
      imie: '',
      nazwisko: '',
      login: '',
      haslo: '',
      stopien: '',
      rola: 'USER'
    };
  }
}
