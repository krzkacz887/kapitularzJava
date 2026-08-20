package org.example.controller;

import com.fasterxml.jackson.annotation.JsonView;
import org.example.model.Proba;
import org.example.model.Uzytkownik;
import org.example.model.Zadanie;
import org.example.model.ZadanieNaKarcie;
import org.example.repository.ProbaRepo;
import org.example.repository.UzytkownikRepo;
import org.example.repository.ZadanieRepo;
import org.example.view.Views;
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

    public record UpdateZadanieRequest(String stan, String komentarz) {}

    @GetMapping
    @JsonView(Views.Publiczne.class)
    public List<Proba> getAllProby() {
        return probaRepo.findAll();
    }

    @PostMapping
    public Proba createProba(@RequestBody Proba proba) {
        if (proba.getUzytkownik() != null && proba.getUzytkownik().getId() != null) {
            Uzytkownik uzytkownik = uzytkownikRepo.findById(proba.getUzytkownik().getId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie ma użytkownika o ID: " + proba.getUzytkownik().getId()));
            proba.setUzytkownik(uzytkownik);
        }
        if (proba.getAutorProby() != null && proba.getAutorProby().getId() != null) {
            Uzytkownik autor = uzytkownikRepo.findById(proba.getAutorProby().getId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie ma autora o ID: " + proba.getAutorProby().getId()));
            proba.setAutorProby(autor);
        }
        if (proba.getZadaniaNaKarcie() != null) {
            for (ZadanieNaKarcie zadNaKarcie : proba.getZadaniaNaKarcie()) {
                zadNaKarcie.setProba(proba);

                if (zadNaKarcie.getZadanie() != null && zadNaKarcie.getZadanie().getId() != null) {
                    Zadanie zadanie = zadanieRepo.findById(zadNaKarcie.getZadanie().getId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie ma zadania o ID: " + zadNaKarcie.getZadanie().getId()));
                    zadNaKarcie.setZadanie(zadanie);
                }
            }
        }
        return probaRepo.save(proba);
    }

    @GetMapping("/{id}")
    @JsonView(Views.Publiczne.class)
    public Proba getProbaById(@PathVariable Long id) {
        return probaRepo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie znaleziono próby o ID: " + id));
    }

    @GetMapping("/uzytkownik/{uzytkownikId}")
    @JsonView(Views.Publiczne.class)
    public Proba getProbaByUzytkownikId(@PathVariable Long uzytkownikId) {
        return probaRepo.findByUzytkownikId(uzytkownikId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Nie znaleziono próby dla użytkownika o ID: " + uzytkownikId));
    }

    @DeleteMapping("/{id}")
    public void deleteProbaById(@PathVariable Long id){
        if (!probaRepo.existsById(id)) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Nie znaleziono proby o podanym ID!");
        }
        probaRepo.deleteById(id);
    }

    @GetMapping("/{id}/zadania")
    @JsonView(Views.Publiczne.class)
    public List<ZadanieNaKarcie> getZadaniaZProby(@PathVariable Long id) {
        Proba proba = probaRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie znaleziono próby o ID: " + id));

        return proba.getZadaniaNaKarcie();
    }

    @PostMapping("/{id}/zadania")
    public ZadanieNaKarcie addZadanieToProba(@PathVariable Long id, @RequestBody Long zadanieId) {
        Proba proba = probaRepo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie znaleziono próby o ID: " + id));

        if (zadanieId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Musisz podać ID szablonu zadania!");
        }
        Zadanie zadanie = zadanieRepo.findById(zadanieId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie ma szablonu zadania o ID: " + zadanieId));
        ZadanieNaKarcie noweZadanieNaKarcie = new ZadanieNaKarcie();
        noweZadanieNaKarcie.setZadanie(zadanie);
        noweZadanieNaKarcie.setProba(proba);
        noweZadanieNaKarcie.setStan("OTWARTE");
        noweZadanieNaKarcie.setKomentarz("");
        proba.getZadaniaNaKarcie().add(noweZadanieNaKarcie);
        probaRepo.save(proba);

        return noweZadanieNaKarcie;
    }

    @PatchMapping("/{probaId}/zaliczZadanie/{zadanieNaKarcieId}")
    public ZadanieNaKarcie zaliczZadanie(@PathVariable Long probaId, @PathVariable Long zadanieNaKarcieId, @RequestBody UpdateZadanieRequest request){
        Proba proba = probaRepo.findById(probaId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Nie znaleziono próby o ID: " + probaId));

        ZadanieNaKarcie zadanie = proba.getZadaniaNaKarcie().stream()
                .filter(z -> z.getId() != null && z.getId().equals(zadanieNaKarcieId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "W próbie nie znaleziono zadania na karcie o ID: " + zadanieNaKarcieId));

        if (request.stan() != null) {
            zadanie.setStan(request.stan());
        }
        if (request.komentarz() != null) {
            zadanie.setKomentarz(request.komentarz());
        }
        probaRepo.save(proba);
        return zadanie;
    }
}
