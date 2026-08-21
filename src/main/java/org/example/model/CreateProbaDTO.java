package org.example.model;

import lombok.Data;

@Data
public class CreateProbaDTO {
    private Long uzytkownikId;
    private Long autorProbyId;
    private String stopien;
    private String dataOtwarcia;
}
