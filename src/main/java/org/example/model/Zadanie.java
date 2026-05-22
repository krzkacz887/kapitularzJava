package org.example.model;
import jakarta.persistence.*;
import lombok.Data;

import java.util.List;

@Entity
@Table(name = "zadania")
@Data
public class Zadanie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String kategoria;
    private String stopien;
    private String tresc;
    @OneToMany(mappedBy = "zadanie")
    private List<ZadanieNaKarcie> pozycje;
}
