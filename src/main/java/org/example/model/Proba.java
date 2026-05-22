package org.example.model;

import jakarta.persistence.*;
import lombok.Data;

import java.util.Date;
import java.util.List;

@Entity
@Table(name = "proby")
@Data
public class Proba{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "uzytkownik_id", unique = true)
    private Uzytkownik uzytkownik;

    @OneToOne
    @JoinColumn(name = "autor_id")
    private Uzytkownik autorProby;

    @OneToMany(mappedBy = "proba", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ZadanieNaKarcie> zadania;

    private String dataOtwarcia;
    private String stopien;
}