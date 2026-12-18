package com.hcorr.common.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "tabela_comissao_parcela")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TabelaComissaoParcela {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "ordem", nullable = false)
    private int ordem;

    @Column(name = "percentual_corretora", nullable = false, precision = 7, scale = 2)
    private BigDecimal percentualCorretora;

    @Column(name = "percentual_vendedor", nullable = false, precision = 5, scale = 2)
    private BigDecimal percentualVendedor;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tabela_comissao_id", nullable = false)
    private TabelaComissao tabelaComissao;

    @Column(name = "vitalicio", nullable = false)
    private boolean vitalicio;
}
