package org.example.model;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonView;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.view.Views;

import java.util.List;

@Entity
@Table(name = "zadania")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Zadanie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonView(Views.Publiczne.class)
    private Long id;
    @JsonView(Views.Publiczne.class)
    private String kategoria;
    @JsonView(Views.Publiczne.class)
    private String stopien;
    @JsonView(Views.Publiczne.class)
    @Lob
    @Column(name = "tresc", columnDefinition = "TEXT")
    private String tresc;

}
