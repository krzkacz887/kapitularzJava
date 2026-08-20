package org.example.model;

import jakarta.persistence.*;
import lombok.Data;
import com.fasterxml.jackson.annotation.JsonView;
import org.example.view.Views;

@Entity
@Table(name = "uzytkownicy")
@Data
public class Uzytkownik {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonView(Views.Publiczne.class)
    private Long id;
    @Column(unique = true, nullable = false)
    @JsonView(Views.Publiczne.class)
    private String login;

    private String haslo;
    @JsonView(Views.Publiczne.class)
    private String imie;
    @JsonView(Views.Publiczne.class)
    private String nazwisko;
    @JsonView(Views.Publiczne.class)
    private String rola;
    @JsonView(Views.Publiczne.class)
    private String stopien;

    public interface Publiczne {}
}
