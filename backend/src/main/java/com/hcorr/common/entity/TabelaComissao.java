package com.hcorr.common.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "tabela_comissao")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TabelaComissao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "ativo", nullable = false)
    private boolean ativo;

    @Column(name = "nome", nullable = false, length = 120, unique = true)
    private String nome;

    @Builder.Default
    @OrderBy("ordem")
    @OneToMany(mappedBy = "tabelaComissao", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TabelaComissaoParcela> parcelas = new ArrayList<>();

    @Column(name = "vigencia_fim")
    private LocalDate vigenciaFim;

    @Column(name = "vigencia_inicio", nullable = false)
    private LocalDate vigenciaInicio;
}
