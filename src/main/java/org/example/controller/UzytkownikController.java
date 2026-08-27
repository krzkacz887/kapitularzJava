package org.example.controller;

import com.fasterxml.jackson.annotation.JsonView;
import org.example.model.Uzytkownik;
import org.example.repository.UzytkownikRepo;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.example.view.Views;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/uzytkownicy")
@CrossOrigin(origins = "*")
public class UzytkownikController {
    private final UzytkownikRepo uzytkownikRepo;
    public UzytkownikController(UzytkownikRepo uzytkownikRepo) {
        this.uzytkownikRepo = uzytkownikRepo;
    }

    public static class LoginRequest {
        private String login;
        private String haslo;

        public String getLogin() { return login; }
        public void setLogin(String login) { this.login = login; }
        public String getHaslo() { return haslo; }
        public void setHaslo(String haslo) { this.haslo = haslo; }
    }

    @PostMapping("/login")
    @JsonView(Views.Publiczne.class)
    public Uzytkownik zaloguj(@RequestBody LoginRequest loginRequest) {
        Uzytkownik uzytkownik = uzytkownikRepo.findByLogin(loginRequest.getLogin())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Nieprawidłowy login lub hasło"));

        if (!uzytkownik.getHaslo().equals(loginRequest.getHaslo())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Nieprawidłowy login lub hasło");
        }

        return uzytkownik;
    }

    @GetMapping
    @JsonView(Views.Publiczne.class)
    public List<Uzytkownik> wszyscyUzytkownicy() {
        return uzytkownikRepo.findAll();
    }

    @GetMapping("/login/{login}")
    @JsonView(Views.Publiczne.class)
    public Uzytkownik findUzytkownikByLogin(@PathVariable String login){
        return uzytkownikRepo.findByLogin(login).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.NOT_FOUND, "Nie znaleziono użytkownika o loginie: " + login));
    }
    @GetMapping("/id/{id}")
    @JsonView(Views.Publiczne.class)
    public Uzytkownik findUzytkownikById(@PathVariable long id){
        return uzytkownikRepo.findById(id).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.NOT_FOUND, "Nie znaleziono użytkownika o id: " + id));
    }
    @PostMapping
    public Uzytkownik createUzytkownik(@RequestBody Uzytkownik uzytkownik) {
        if(uzytkownikRepo.findByLogin(uzytkownik.getLogin()).isPresent()){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Użytkownik o takim loginie już istnieje");
        }
        return uzytkownikRepo.save(uzytkownik);
    }

    @DeleteMapping("/{id}")
    public void deleteUzytkownik(@PathVariable Long id){
        if (!uzytkownikRepo.existsById(id)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.NOT_FOUND, "Nie znaleziono użytkownika o podanym ID!");
        }
        uzytkownikRepo.deleteById(id);
    }

    @PatchMapping("/{id}/stopien")
    public ResponseEntity<Uzytkownik> zmienStopien(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        String nowyStopien = body.get("stopien");
        Uzytkownik user = uzytkownikRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        user.setStopien(nowyStopien);
        Uzytkownik zaktualizowany = uzytkownikRepo.save(user);

        return ResponseEntity.ok(zaktualizowany);
    }
}

