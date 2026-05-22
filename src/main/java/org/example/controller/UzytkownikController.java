package org.example.controller;

import org.example.model.Uzytkownik;
import org.example.repository.UzytkownikRepo;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/uzytkownicy")
@CrossOrigin(origins = "*")
public class UzytkownikController {
    private final UzytkownikRepo uzytkownikRepo;
    public UzytkownikController(UzytkownikRepo uzytkownikRepo) {
        this.uzytkownikRepo = uzytkownikRepo;
    }

    @GetMapping
    public List<Uzytkownik> wszyscyUzytkownicy() {
        return uzytkownikRepo.findAll();
    }
    @GetMapping("/login/{login}")
    public Uzytkownik findUzytkownikByLogin(@PathVariable String login){
        return uzytkownikRepo.findByLogin(login).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.NOT_FOUND, "Nie znaleziono użytkownika o loginie: " + login));
    }
    @GetMapping("/id/{id}")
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
}
