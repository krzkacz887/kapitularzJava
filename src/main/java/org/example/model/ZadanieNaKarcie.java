package org.example.model;

import jakarta.persistence.*;
import lombok.Data;
import org.example.model.Zadanie;
import org.example.model.Proba;

@Entity
@Table(name = "zadaniaNaKartach")
@Data
public class ZadanieNaKarcie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "proba_id")
    private Proba proba;

    @ManyToOne
    @JoinColumn(name = "zadanie_id")
    private Zadanie zadanie;

    private String stan;
    private String komentarz;
    private String materiały;

}
