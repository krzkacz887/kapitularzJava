package org.example.repository;

import org.example.model.Uzytkownik;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UzytkownikRepo extends JpaRepository<Uzytkownik, Long>{
    Optional<Uzytkownik> findByLogin(String login);
}
