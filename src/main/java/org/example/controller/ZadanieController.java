package org.example.controller;

import org.example.model.Uzytkownik;
import org.example.model.Zadanie;
import org.example.model.ZadanieDto;
import org.example.repository.UzytkownikRepo;
import org.example.repository.ZadanieRepo;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/zadania")
@CrossOrigin(origins = "*")
public class ZadanieController {
    private final ZadanieRepo zadanieRepo;
    public ZadanieController(ZadanieRepo zadanieRepo) {
        this.zadanieRepo = zadanieRepo;
    }

    @GetMapping
    public List<Zadanie> wszystkieZadania() {
        return zadanieRepo.findAll();
    }

    @GetMapping("/{id}")
    public Zadanie findZadanieById(@PathVariable long id){
        return zadanieRepo.findById(id).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.NOT_FOUND, "Nie znaleziono zadania o id: " + id));
    }
    @PostMapping
    public ResponseEntity<Zadanie> createZadanie(@RequestBody ZadanieDto dto) {
        Zadanie zadanie = new Zadanie();
        zadanie.setTresc(dto.getTresc());
        zadanie.setKategoria(dto.getKategoria());
        zadanie.setStopien(dto.getStopien());

        Zadanie zapisane = zadanieRepo.save(zadanie);
        return ResponseEntity.ok(zapisane);
    }

}
