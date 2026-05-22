package org.example.repository;

import org.example.model.Zadanie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface ZadanieRepo extends JpaRepository<Zadanie, Long>{
    Optional<Zadanie> findByKategoria(String login);
}
