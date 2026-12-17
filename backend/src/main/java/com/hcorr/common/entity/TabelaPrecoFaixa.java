package com.hcorr.common.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "tabela_preco_faixa")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TabelaPrecoFaixa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "idade_final")
    private Integer idadeFinal;

    @Column(name = "idade_inicial", nullable = false)
    private int idadeInicial;

    @Column(name = "ordem", nullable = false)
    private int ordem;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tabela_preco_id", nullable = false)
    private TabelaPreco tabelaPreco;

    @Builder.Default
    @ElementCollection
    @CollectionTable(name = "tabela_preco_valor", joinColumns = @JoinColumn(name = "tabela_preco_faixa_id"))
    @MapKeyColumn(name = "plano_id")
    @Column(name = "valor", nullable = false, precision = 12, scale = 2)
    private Map<Long, BigDecimal> valores = new HashMap<>();
}
