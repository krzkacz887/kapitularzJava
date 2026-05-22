package org.example.repository;

import org.example.model.Proba;
import org.example.model.Uzytkownik;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

public interface ProbaRepo extends JpaRepository<Proba, Long>{
    Optional<Proba> findByUzytkownik_Login(String login);
}
