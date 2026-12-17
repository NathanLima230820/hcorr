ALTER TABLE plano DROP CONSTRAINT ck_plano_acomodacao;

ALTER TABLE plano ADD CONSTRAINT ck_plano_acomodacao
    CHECK (acomodacao IN ('AMBULATORIAL', 'APARTAMENTO', 'ENFERMARIA'));
