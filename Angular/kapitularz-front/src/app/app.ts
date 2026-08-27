import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Api, Proba, Uzytkownik } from './services/api';
import { ProbaViewComponent } from './proba-view';
import { DodajPodopiecznegoComponent } from './dodajUzytkownika';
import { ListaPodopiecznychComponent } from './listaProb-view';
import { DodajProbeComponent } from './dodajProbe-view';
import { forkJoin } from 'rxjs';
import { listaZadanComponent } from './listaZadan-view';
import Typed from 'typed.js';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, ProbaViewComponent, DodajPodopiecznegoComponent, ListaPodopiecznychComponent, DodajProbeComponent, listaZadanComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css', 'style.css']
})
export class App implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('typedElement') typedElement!: ElementRef;
  private typed!: Typed;

  loginInput: string = '';
  hasloInput: string = '';
  zalogowano: boolean = false;
  zalogowanyUzytkownik?: Uzytkownik;
  mojaProba: Proba | null = null;
  blad: string = '';
  podopieczni: any[] = [];
  moduly: boolean[] = [false, false, false, false, false];

  constructor(
    private apiService: Api,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const savedUser = sessionStorage.getItem('currentUser');
    if (savedUser) {
      this.zalogowanyUzytkownik = JSON.parse(savedUser);
      this.zalogowano = true;
      this.odswiezDane();
    }
  }

  ngAfterViewInit(): void {
    if (this.typedElement) {
      this.typed = new Typed(this.typedElement.nativeElement, {
        strings: ['Kapitularz'],
        typeSpeed: 200,
        startDelay: 200,
        showCursor: true,
        cursorChar: '|',
        loop: false,
        onComplete: (self) => {
          setTimeout(() => {
            self.cursor.style.display = 'none';
          }, 1000);
        }
      });
    }
  }

  ngOnDestroy(): void {
    if (this.typed) {
      this.typed.destroy();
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
        this.odswiezDane();
        this.loginInput = '';
        this.hasloInput = '';
      },
      error: (err) => {
        this.hasloInput = '';
        if (err.status === 401) {
          this.blad = 'Nieprawidłowy login lub hasło!';
        } else {
          this.blad = 'Błąd połączenia z serwerem.';
        }
        this.cdr.detectChanges();
      }
    });
  }

  odswiezDane(): void {
    if (!this.zalogowanyUzytkownik) return;

    if (this.zalogowanyUzytkownik.rola === 'USER') {
      this.apiService.getProbaByUzytkownikId(this.zalogowanyUzytkownik.id).subscribe({
        next: (proba) => {
          this.mojaProba = proba;
          this.cdr.detectChanges();
        },
        error: () => {
          this.mojaProba = null;
          this.cdr.detectChanges();
        }
      });
    } else if (this.zalogowanyUzytkownik.rola === 'OPIEKUN' || this.zalogowanyUzytkownik.rola === 'ADMIN') {
      forkJoin({
        uzytkownicy: this.apiService.wszyscyUzytkownicy(),
        proby: this.apiService.getAllProby()
      }).subscribe({
        next: ({ uzytkownicy, proby }) => {
          const listaUzytkownikow = uzytkownicy || [];
          const listaProb = proby || [];

          const harcerze = listaUzytkownikow.filter(
            u => u.rola && u.rola.toUpperCase() === 'USER'
          );

          this.podopieczni = harcerze.map(harcerz => {
            const probaHarcerza = listaProb.find(p => p.uzytkownik?.id === harcerz.id);
            return {
              ...harcerz,
              proba: probaHarcerza || null
            };
          });
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Błąd pobierania danych:', err);
          this.cdr.detectChanges();
        }
      });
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
    this.mojaProba = null;
    this.loginInput = '';
    this.blad = '';
    sessionStorage.removeItem('currentUser');
    this.odswiezDane();
  }

  toggleRozwiniecie(id: number): void {
    this.moduly[id] = !this.moduly[id];
  }

  czyRozwiniety(id: number): boolean {
    return this.moduly[id];
  }
}
