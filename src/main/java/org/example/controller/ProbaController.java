package org.example.controller;

import org.example.model.Proba;
import org.example.model.Uzytkownik;
import org.example.model.Zadanie;
import org.example.model.ZadanieNaKarcie;
import org.example.repository.ProbaRepo;
import org.example.repository.UzytkownikRepo;
import org.example.repository.ZadanieRepo;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/proby")
@CrossOrigin(origins = "*")
public class ProbaController {
    private final ProbaRepo probaRepo;
    private final UzytkownikRepo uzytkownikRepo;
    private final ZadanieRepo zadanieRepo;
    public ProbaController(ProbaRepo probaRepo, UzytkownikRepo uzytkownikRepo, ZadanieRepo zadanieRepo) {
        this.probaRepo = probaRepo;
        this.uzytkownikRepo = uzytkownikRepo;
        this.zadanieRepo = zadanieRepo;
    }

    @GetMapping
    public List<Proba> getAllProby() {
        return probaRepo.findAll();
    }

    @PostMapping
    public Proba createProba(@RequestBody Proba proba) {
        if (proba.getUzytkownik() != null && proba.getUzytkownik().getId() != null) {
            Uzytkownik uzytkownik = uzytkownikRepo.findById(proba.getUzytkownik().getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie ma użytkownika o ID: " + proba.getUzytkownik().getId()));
            proba.setUzytkownik(uzytkownik);
        }
        if (proba.getAutorProby() != null && proba.getAutorProby().getId() != null) {
            Uzytkownik autor = uzytkownikRepo.findById(proba.getAutorProby().getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie ma autora o ID: " + proba.getAutorProby().getId()));
            proba.setAutorProby(autor);
        }
        if (proba.getZadaniaNaKarcie() != null) {
            for (ZadanieNaKarcie zadNaKarcie : proba.getZadaniaNaKarcie()) {
                zadNaKarcie.setProba(proba);

                if (zadNaKarcie.getZadanie() != null && zadNaKarcie.getZadanie().getId() != null) {
                    Zadanie zadanie = zadanieRepo.findById(zadNaKarcie.getZadanie().getId())
                            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie ma zadania o ID: " + zadNaKarcie.getZadanie().getId()));
                    zadNaKarcie.setZadanie(zadanie);
                }
            }
        }
        return probaRepo.save(proba);
    }

    @GetMapping("/{id}")
    public Proba getProbaById(@PathVariable Long id) {
        return probaRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie znaleziono próby o ID: " + id));
    }

    @DeleteMapping("/{id}")
    public void deleteProbaById(@PathVariable Long id){
        if (!probaRepo.existsById(id)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.NOT_FOUND, "Nie znaleziono proby o podanym ID!");
        }
        probaRepo.deleteById(id);
    }

    @GetMapping("/{id}/zadania")
    public List<Zadanie> getZadaniaZProby(@PathVariable Long id) {
        Proba proba = probaRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie znaleziono próby o ID: " + id));

        return proba.getZadaniaNaKarcie().stream().map(ZadanieNaKarcie::getZadanie).collect(Collectors.toList());
    }
}
