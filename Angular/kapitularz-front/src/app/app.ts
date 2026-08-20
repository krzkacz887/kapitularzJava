import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Api, Proba, Uzytkownik } from './services/api';
import {ProbaViewComponent} from './proba-view';
import {DodajPodopiecznegoComponent} from './dodajUzytkownika';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, ProbaViewComponent, DodajPodopiecznegoComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit{
  loginInput: string = '';
  hasloInput: string = '';
  zalogowano: boolean = false;
  zalogowanyUzytkownik?: Uzytkownik;
  mojaProba?: Proba;
  blad: string = '';

  constructor(
    private apiService: Api,
  private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const savedUser = sessionStorage.getItem('currentUser');
    if (savedUser) {
      this.zalogowanyUzytkownik = JSON.parse(savedUser);
      this.zalogowano = true;
      if (this.zalogowanyUzytkownik?.id) {
        this.pobierzProbeUzytkownika(this.zalogowanyUzytkownik.id);
      }
    }
  }

  zaloguj(): void {
    if (!this.loginInput.trim() || !this.hasloInput.trim()) return;

    this.blad = '';

    this.apiService.zaloguj({ login: this.loginInput, haslo: this.hasloInput }).subscribe({
      next: (user) => {
        this.zalogowanyUzytkownik = user;
        this.zalogowano = true;

        sessionStorage.setItem('currentUser', JSON.stringify(user));
        this.loginInput = '';
        this.hasloInput = '';

        if (user.id) {
          this.pobierzProbeUzytkownika(user.id);
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.hasloInput = '';
        if (err.status === 401) {
          this.blad = 'Nieprawidłowy login lub hasło!';
        } else {
          this.blad = 'Błąd połączenia z serwerem.';
        }
      }
    });
  }

  odswiezDane(): void {
    console.log('Użytkownik został pomyślnie dodany!');
    if (this.zalogowanyUzytkownik?.id) {
      this.pobierzProbeUzytkownika(this.zalogowanyUzytkownik.id);
    }
  }

  pobierzProbeUzytkownika(uzytkownikId: number): void {
    this.apiService.getProbaByUzytkownikId(uzytkownikId).subscribe({
      next: (proba) => {
        this.mojaProba = proba;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Błąd pobierania próby:', err)
    });
  }

  wyloguj(): void {
    this.zalogowanyUzytkownik = undefined;
    this.mojaProba = undefined;
    this.loginInput = '';
    this.blad = '';
  }
}
