package com.hcorr.common.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "perfil_acesso")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PerfilAcesso {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "administrador", nullable = false)
    private boolean administrador;

    @Column(name = "ativo", nullable = false)
    private boolean ativo;

    @Column(name = "nome", nullable = false, length = 60, unique = true)
    private String nome;

    @Column(name = "vendedor", nullable = false)
    private boolean vendedor;

    @Builder.Default
    @OneToMany(mappedBy = "perfilAcesso", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PerfilAcessoPermissao> permissoes = new ArrayList<>();
}
