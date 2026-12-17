ALTER TABLE cliente ADD COLUMN vendedor_id BIGINT;

ALTER TABLE cliente ADD CONSTRAINT fk_cliente_vendedor FOREIGN KEY (vendedor_id) REFERENCES vendedor (id);

CREATE INDEX ix_cliente_vendedor ON cliente (vendedor_id);
