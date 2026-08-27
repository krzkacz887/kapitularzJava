import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {Observable, switchMap} from 'rxjs';

export interface Uzytkownik {
  id: number;
  login: string;
  imie: string;
  nazwisko: string;
  rola: string;
  stopien: string;
}

export interface CreateUzytkownikDto {
  login: string;
  haslo: string;
  imie: string;
  nazwisko: string;
  rola: string;
  stopien: string;
}

export interface LoginInfo {
  login: string;
  haslo: string;
}

export interface Zadanie{
  id: number;
  kategoria: string;
  stopien: string;
  tresc: string;
}

export interface ZadanieDto{
  kategoria: string;
  stopien: string;
  tresc: string;
}

export interface DodajZadanieDto {
  zadanieId?: number;
  tresc?: string;
  kategoria?: string;
  komentarz?: string;
  materialy?: string;
}

export interface ZadanieNaKarcie {
  id?: number;
  stan?: string;
  komentarz?: string;
  zadanie?: Zadanie;
  proba?: Proba;
}

export interface Proba {
  id?: number;
  dataOtwarcia?: string;
  stopien?: string;
  uzytkownik?: Uzytkownik;
  autorProby?: Uzytkownik;
  zadaniaNaKarcie?: ZadanieNaKarcie[];
}

export interface CreateProbaDto {
  uzytkownikId: number;
  autorProbyId: number;
  stopien: string;
  dataOtwarcia?: string;
}

@Injectable({
  providedIn: 'root',
})
export class Api {
  private uzytkownikUrl = 'http://localhost:8080/api/uzytkownicy';
  private probaUrl = 'http://localhost:8080/api/proby';
  private zadanieUrl = 'http://localhost:8080/api/zadania';

  constructor(private http: HttpClient) {}

  // uzytkownik
  wszyscyUzytkownicy(): Observable<Uzytkownik[]>{
    return this.http.get<Uzytkownik[]>(`${this.uzytkownikUrl}`);
  }
  findUzytkownikByLogin(login: string): Observable<Uzytkownik>{
    return this.http.get<Uzytkownik>(`${this.uzytkownikUrl}/login/${login}`);
  }
  findUzytkownikById(id: number): Observable<Uzytkownik>{
    return this.http.get<Uzytkownik>(`${this.uzytkownikUrl}/id/${id}`);
  }
  createUzytkownik(uzytkownik: CreateUzytkownikDto): Observable<Uzytkownik>{
    return this.http.post<Uzytkownik>(`${this.uzytkownikUrl}`,uzytkownik);
  }
  deleteUzytkownik (id: number): Observable<void> {
    return this.http.delete<void>(`${this.uzytkownikUrl}/${id}`);
  }
  zaloguj(credentials: LoginInfo): Observable<Uzytkownik> {
    return this.http.post<Uzytkownik>(`${this.uzytkownikUrl}/login`, credentials);
  }
  zmienStopienUzytkownika(uzytkownikId: number, nowyStopien: string): Observable<Uzytkownik> {
    return this.http.patch<Uzytkownik>(`${this.uzytkownikUrl}/${uzytkownikId}/stopien`, { stopien: nowyStopien });
  }

  // proba
  getAllProby(): Observable<Proba[]> {
    return this.http.get<Proba[]>(this.probaUrl);
  }
  getProbaById(id: number): Observable<Proba> {
    return this.http.get<Proba>(`${this.probaUrl}/${id}`);
  }
  getProbaByUzytkownikId(uzytkownikId: number): Observable<Proba> {
    return this.http.get<Proba>(`${this.probaUrl}/uzytkownik/${uzytkownikId}`);
  }
  createProba(proba: CreateProbaDto): Observable<Proba> {
    return this.http.post<Proba>(this.probaUrl, proba);
  }
  deleteProbaById(id: number): Observable<void> {
    return this.http.delete<void>(`${this.probaUrl}/${id}`);
  }
  getZadaniaZProby(id: number): Observable<ZadanieNaKarcie[]> {
    return this.http.get<ZadanieNaKarcie[]>(`${this.probaUrl}/${id}/zadania`);
  }
  addZadanieToProba(probaId: number, zadanieId: number): Observable<ZadanieNaKarcie> {
    return this.http.post<ZadanieNaKarcie>(`${this.probaUrl}/${probaId}/zadania`, zadanieId);
  }
  zmienStanZadania(probaId: number, zadanieNaKarcieId: number, stan: string, komentarz?: string): Observable<ZadanieNaKarcie> {
    return this.http.patch<ZadanieNaKarcie>(`${this.probaUrl}/${probaId}/zaliczZadanie/${zadanieNaKarcieId}`, {
      stan,
      komentarz
    });
  }


  // zadanie
  wszystkieZadania(): Observable<Zadanie[]>{
    return this.http.get<Zadanie[]>(`${this.zadanieUrl}`);
  }
  findZadaniebyId(id: number): Observable<Zadanie>{
    return this.http.get<Zadanie>(`${this.zadanieUrl}/${id}`);
  }
  createZadanie(zadanie: ZadanieDto): Observable<Zadanie>{
    return this.http.post<Zadanie>(`${this.zadanieUrl}`, zadanie);
  }
  createAndAddZadanie(probaId: number, zadanieDto: { tresc: string; kategoria: string; stopien: string }): Observable<ZadanieNaKarcie> {
    return this.createZadanie(zadanieDto).pipe(
      switchMap((noweZadanie: Zadanie) => this.addZadanieToProba(probaId, noweZadanie.id!))
    );
  }
}
