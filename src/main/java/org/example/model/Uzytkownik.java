package org.example.model;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "uzytkownicy")
@Data
public class Uzytkownik {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String login;
    private String imie;
    private String nazwisko;
    private String rola;
}
