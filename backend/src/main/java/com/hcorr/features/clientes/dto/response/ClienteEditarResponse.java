package com.hcorr.features.clientes.dto.response;

import com.hcorr.common.entity.Cliente;
import com.hcorr.common.entity.Sexo;
import com.hcorr.common.entity.TipoDePessoa;
import java.time.LocalDate;

public record ClienteEditarResponse(
        Long id,
        boolean ativo,
        String bairro,
        String celular,
        String cep,
        String cidade,
        String complemento,
        LocalDate dataNascimento,
        String documento,
        String email,
        String logradouro,
        String nome,
        String nomeContato,
        String nomeFantasia,
        String numero,
        Sexo sexo,
        String telefone,
        TipoDePessoa tipo,
        String uf,
        String vendedorNome) {

    public static ClienteEditarResponse from(Cliente cliente) {
        return new ClienteEditarResponse(
                cliente.getId(),
                cliente.isAtivo(),
                cliente.getBairro(),
                cliente.getCelular(),
                cliente.getCep(),
                cliente.getCidade(),
                cliente.getComplemento(),
                cliente.getDataNascimento(),
                cliente.getDocumento(),
                cliente.getEmail(),
                cliente.getLogradouro(),
                cliente.getNome(),
                cliente.getNomeContato(),
                cliente.getNomeFantasia(),
                cliente.getNumero(),
                cliente.getSexo(),
                cliente.getTelefone(),
                cliente.getTipo(),
                cliente.getUf(),
                cliente.getVendedor() == null ? null : cliente.getVendedor().getNome());
    }
}
