package com.hcorr.common.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "cliente")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Cliente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "ativo", nullable = false)
    private boolean ativo;

    @Column(name = "bairro", length = 80)
    private String bairro;

    @Column(name = "celular", length = 11)
    private String celular;

    @Column(name = "cep", length = 8)
    private String cep;

    @Column(name = "cidade", length = 80)
    private String cidade;

    @Column(name = "complemento", length = 60)
    private String complemento;

    @Column(name = "data_nascimento")
    private LocalDate dataNascimento;

    @Column(name = "documento", nullable = false, length = 14, unique = true)
    private String documento;

    @Column(name = "email", length = 120)
    private String email;

    @Column(name = "logradouro", length = 150)
    private String logradouro;

    @Column(name = "nome", nullable = false, length = 150)
    private String nome;

    @Column(name = "nome_contato", length = 120)
    private String nomeContato;

    @Column(name = "nome_fantasia", length = 150)
    private String nomeFantasia;

    @Column(name = "numero", length = 10)
    private String numero;

    @Enumerated(EnumType.STRING)
    @Column(name = "sexo", length = 10)
    private Sexo sexo;

    @Column(name = "telefone", length = 11)
    private String telefone;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", nullable = false, length = 20)
    private TipoDePessoa tipo;

    @Column(name = "uf", length = 2)
    private String uf;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendedor_id")
    private Vendedor vendedor;
}
