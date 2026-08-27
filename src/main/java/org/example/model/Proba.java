package org.example.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonView;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.view.Views;

import java.util.Date;
import java.util.List;

@Entity
@Table(name = "proby")
@Data
public class Proba{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonView(Views.Publiczne.class)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "uzytkownik_id")
    @JsonView(Views.Publiczne.class)
    private Uzytkownik uzytkownik;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "autor_id")
    @JsonView(Views.Publiczne.class)
    private Uzytkownik autorProby;

    @OneToMany(mappedBy = "proba", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonView(Views.Publiczne.class)
    private List<ZadanieNaKarcie> zadaniaNaKarcie;

    @JsonView(Views.Publiczne.class)
    private String dataOtwarcia;
    @JsonView(Views.Publiczne.class)
    private String stopien;
}