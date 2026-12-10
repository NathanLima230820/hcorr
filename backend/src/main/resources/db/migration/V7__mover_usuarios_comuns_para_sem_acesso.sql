INSERT INTO perfil_acesso (nome, ativo, administrador) VALUES ('Sem acesso', TRUE, FALSE);

INSERT INTO perfil_acesso_permissao (perfil_acesso_id, menu, leitura, inclusao, alteracao, exclusao)
SELECT id, 'OPERADORAS', FALSE, FALSE, FALSE, FALSE FROM perfil_acesso WHERE nome = 'Sem acesso';

INSERT INTO perfil_acesso_permissao (perfil_acesso_id, menu, leitura, inclusao, alteracao, exclusao)
SELECT id, 'PERFIS_ACESSO', FALSE, FALSE, FALSE, FALSE FROM perfil_acesso WHERE nome = 'Sem acesso';

INSERT INTO perfil_acesso_permissao (perfil_acesso_id, menu, leitura, inclusao, alteracao, exclusao)
SELECT id, 'PLANOS', FALSE, FALSE, FALSE, FALSE FROM perfil_acesso WHERE nome = 'Sem acesso';

INSERT INTO perfil_acesso_permissao (perfil_acesso_id, menu, leitura, inclusao, alteracao, exclusao)
SELECT id, 'USUARIOS', FALSE, FALSE, FALSE, FALSE FROM perfil_acesso WHERE nome = 'Sem acesso';

UPDATE usuario
SET perfil_acesso_id = (SELECT id FROM perfil_acesso WHERE nome = 'Sem acesso')
WHERE login <> 'admin';
