package org.example.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;
import java.util.List;

@Entity
@Table(name = "proby")
@Data
public class Proba{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "uzytkownik_id", unique = true)
    private Uzytkownik uzytkownik;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "autor_id")
    private Uzytkownik autorProby;

    @OneToMany(mappedBy = "proba", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ZadanieNaKarcie> zadaniaNaKarcie;

    private String dataOtwarcia;
    private String stopien;
}