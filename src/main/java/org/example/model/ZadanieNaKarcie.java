package org.example.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonView;
import jakarta.persistence.*;
import lombok.Data;
import org.example.model.Zadanie;
import org.example.model.Proba;
import org.example.view.Views;

@Entity
@Table(name = "zadaniaNaKartach")
@Data
public class ZadanieNaKarcie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonView(Views.Publiczne.class)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "proba_id")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Proba proba;

    @ManyToOne
    @JoinColumn(name = "zadanie_id")
    @JsonView(Views.Publiczne.class)
    private Zadanie zadanie;

    @JsonView(Views.Publiczne.class)
    private String stan;
    @JsonView(Views.Publiczne.class)
    private String komentarz;
    @JsonView(Views.Publiczne.class)
    private String materialy;

}
