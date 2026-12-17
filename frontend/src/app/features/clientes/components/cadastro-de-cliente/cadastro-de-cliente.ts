import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAbas } from '../../../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { mascararCep } from '../../../../shared/formatadores/cep';
import { mascararCnpj } from '../../../../shared/formatadores/cnpj';
import { mascararCpf, somenteDigitos } from '../../../../shared/formatadores/cpf';
import { mascararTelefone } from '../../../../shared/formatadores/telefone';
import {
  ClienteEdicao,
  ClienteRequisicao,
  Endereco,
  ROTULO_DO_SEXO,
  ROTULO_DO_TIPO,
  Sexo,
  TipoDePessoa,
  UFS,
} from '../../models/cliente';
import { ServicoDeClientes } from '../../services/servico-de-clientes';

interface DadosDoCliente {
  readonly ativo: boolean;
  readonly bairro: string;
  readonly celular: string;
  readonly cep: string;
  readonly cidade: string;
  readonly complemento: string;
  readonly dataNascimento: string;
  readonly documento: string;
  readonly email: string;
  readonly logradouro: string;
  readonly nome: string;
  readonly nomeContato: string;
  readonly nomeFantasia: string;
  readonly numero: string;
  readonly sexo: Sexo | '';
  readonly telefone: string;
  readonly tipo: TipoDePessoa | '';
  readonly uf: string;
}

type CampoDoEndereco = 'bairro' | 'cidade' | 'logradouro' | 'uf';

const CAMPOS_DO_ENDERECO: readonly CampoDoEndereco[] = ['bairro', 'cidade', 'logradouro', 'uf'];

const VAZIO: DadosDoCliente = {
  ativo: true,
  bairro: '',
  celular: '',
  cep: '',
  cidade: '',
  complemento: '',
  dataNascimento: '',
  documento: '',
  email: '',
  logradouro: '',
  nome: '',
  nomeContato: '',
  nomeFantasia: '',
  numero: '',
  sexo: '',
  telefone: '',
  tipo: '',
  uf: '',
};

@Component({
  imports: [FormField],
  selector: 'hcorr-cadastro-de-cliente',
  templateUrl: './cadastro-de-cliente.html',
})
export class CadastroDeCliente implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDeClientes = inject(ServicoDeClientes);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  readonly aoSalvar = input<() => void>();
  readonly id = input<number>();
  readonly idDaAba = input.required<string>();

  protected readonly dados = signal<DadosDoCliente>(VAZIO);

  protected readonly formulario = form(this.dados, (caminho) => {
    required(caminho.nome);
    maxLength(caminho.nome, 150);
    maxLength(caminho.nomeFantasia, 150);
    maxLength(caminho.nomeContato, 120);
    maxLength(caminho.email, 120);
    maxLength(caminho.logradouro, 150);
    maxLength(caminho.numero, 10);
    maxLength(caminho.complemento, 60);
    maxLength(caminho.bairro, 80);
    maxLength(caminho.cidade, 80);
  });

  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly salvando = signal(false);
  protected readonly situacaoDoCep = signal<string | null>(null);
  protected readonly vendedorNome = signal<string | null>(null);

  private buscaDoCep = 0;
  private ultimoCepBuscado = '';

  protected readonly tipos: readonly { readonly rotulo: string; readonly valor: TipoDePessoa }[] = [
    { rotulo: ROTULO_DO_TIPO.PESSOA_FISICA, valor: 'PESSOA_FISICA' },
    { rotulo: ROTULO_DO_TIPO.PESSOA_JURIDICA, valor: 'PESSOA_JURIDICA' },
  ];

  protected readonly sexos: readonly { readonly rotulo: string; readonly valor: Sexo }[] = [
    { rotulo: ROTULO_DO_SEXO.FEMININO, valor: 'FEMININO' },
    { rotulo: ROTULO_DO_SEXO.MASCULINO, valor: 'MASCULINO' },
  ];

  protected readonly ufs = UFS;

  protected readonly edicao = computed(() => this.id() !== undefined);
  protected readonly fisica = computed(() => this.dados().tipo === 'PESSOA_FISICA');
  protected readonly tipoEscolhido = computed(() => this.dados().tipo !== '');
  protected readonly semUf = computed(() => this.dados().uf === '');

  protected readonly podeSalvar = computed(() =>
    this.servicoDePermissoes.pode('CLIENTES', this.edicao() ? 'ALTERACAO' : 'INCLUSAO'),
  );

  protected readonly titulo = computed(() => {
    if (!this.edicao()) {
      return 'Novo cliente';
    }
    return this.podeSalvar() ? 'Editar cliente' : 'Visualizar cliente';
  });

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }

    this.carregando.set(true);
    this.servicoDeClientes.editar(id).subscribe({
      next: (cliente) => {
        this.preencher(cliente);
        this.carregando.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregando.set(false);
      },
    });
  }

  protected tipoEh(tipo: TipoDePessoa): boolean {
    return this.dados().tipo === tipo;
  }

  protected sexoEh(sexo: Sexo): boolean {
    return this.dados().sexo === sexo;
  }

  protected ufEh(uf: string): boolean {
    return this.dados().uf === uf;
  }

  protected aoEscolherTipo(tipo: TipoDePessoa): void {
    if (this.dados().tipo === tipo) {
      return;
    }
    this.dados.update((atuais) => ({ ...atuais, documento: '', tipo }));
  }

  protected aoEscolherSexo(sexo: Sexo): void {
    this.dados.update((atuais) => ({ ...atuais, sexo }));
  }

  protected aoEscolherUf(evento: Event): void {
    const uf = (evento.target as HTMLSelectElement).value;
    this.dados.update((atuais) => ({ ...atuais, uf }));
  }

  protected aoDigitarDocumento(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const documento = this.fisica() ? mascararCpf(campo.value) : mascararCnpj(campo.value);
    campo.value = documento;
    this.dados.update((atuais) => ({ ...atuais, documento }));
  }

  protected aoDigitarTelefone(campoDoDado: 'celular' | 'telefone', evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const telefone = mascararTelefone(campo.value);
    campo.value = telefone;
    this.dados.update((atuais) => ({ ...atuais, [campoDoDado]: telefone }));
  }

  protected aoDigitarCep(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const cep = mascararCep(campo.value);
    campo.value = cep;
    this.dados.update((atuais) => ({ ...atuais, cep }));

    const digitos = somenteDigitos(cep);
    if (digitos.length === 8 && digitos !== this.ultimoCepBuscado) {
      this.buscarCep(digitos);
    } else if (digitos.length < 8) {
      this.ultimoCepBuscado = '';
      this.situacaoDoCep.set(null);
    }
  }

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();
    if (!this.podeSalvar()) {
      return;
    }

    this.formulario().markAsTouched();
    this.erro.set(null);

    const problema = this.criticar();
    if (problema) {
      this.erro.set(problema);
      return;
    }

    if (this.formulario().invalid()) {
      return;
    }

    this.salvando.set(true);
    try {
      const id = this.id();
      const requisicao = this.montarRequisicao();

      if (id === undefined) {
        await firstValueFrom(this.servicoDeClientes.criar(requisicao));
      } else {
        await firstValueFrom(this.servicoDeClientes.atualizar(id, requisicao));
      }

      this.aoSalvar()?.();
      this.servicoDeAvisos.sucesso('Cliente salvo com sucesso!');
      this.servicoDeAbas.fechar(this.idDaAba());
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível salvar!');
    } finally {
      this.salvando.set(false);
    }
  }

  protected cancelar(): void {
    this.servicoDeAbas.fechar(this.idDaAba());
  }

  private buscarCep(cep: string): void {
    this.ultimoCepBuscado = cep;
    const busca = ++this.buscaDoCep;
    this.situacaoDoCep.set('Buscando o endereço...');

    this.servicoDeClientes.buscarCep(cep).subscribe({
      next: (endereco) => {
        if (busca !== this.buscaDoCep) {
          return;
        }
        this.completarEndereco(endereco);
        this.situacaoDoCep.set('Endereço preenchido pelo CEP.');
      },
      error: (falha: Error) => {
        if (busca !== this.buscaDoCep) {
          return;
        }
        this.situacaoDoCep.set(falha.message);
      },
    });
  }

  private completarEndereco(endereco: Endereco): void {
    this.dados.update((atuais) => {
      const novos = Object.fromEntries(
        CAMPOS_DO_ENDERECO.map((campo) => [campo, endereco[campo] ?? '']),
      );
      return { ...atuais, ...novos };
    });
  }

  private preencher(cliente: ClienteEdicao): void {
    this.vendedorNome.set(cliente.vendedorNome);
    const fisica = cliente.tipo === 'PESSOA_FISICA';
    this.ultimoCepBuscado = cliente.cep ?? '';
    this.dados.set({
      ativo: cliente.ativo,
      bairro: cliente.bairro ?? '',
      celular: mascararTelefone(cliente.celular ?? ''),
      cep: mascararCep(cliente.cep ?? ''),
      cidade: cliente.cidade ?? '',
      complemento: cliente.complemento ?? '',
      dataNascimento: cliente.dataNascimento ?? '',
      documento: fisica ? mascararCpf(cliente.documento) : mascararCnpj(cliente.documento),
      email: cliente.email ?? '',
      logradouro: cliente.logradouro ?? '',
      nome: cliente.nome,
      nomeContato: cliente.nomeContato ?? '',
      nomeFantasia: cliente.nomeFantasia ?? '',
      numero: cliente.numero ?? '',
      sexo: cliente.sexo ?? '',
      telefone: mascararTelefone(cliente.telefone ?? ''),
      tipo: cliente.tipo,
      uf: cliente.uf ?? '',
    });
  }

  private criticar(): string | null {
    const dados = this.dados();
    if (dados.tipo === '') {
      return 'Selecione pessoa física ou jurídica!';
    }

    const documento = somenteDigitos(dados.documento);
    if (this.fisica() && documento.length !== 11) {
      return 'O CPF deve ter 11 dígitos!';
    }
    if (!this.fisica() && documento.length !== 14) {
      return 'O CNPJ deve ter 14 dígitos!';
    }

    if (this.fisica()) {
      if (!dados.dataNascimento) {
        return 'Informe a data de nascimento!';
      }
      if (dados.sexo === '') {
        return 'Selecione o sexo!';
      }
    }

    if (dados.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email.trim())) {
      return 'Informe um e-mail válido!';
    }

    for (const [valor, mensagem] of [
      [dados.telefone, 'O telefone deve ter DDD e número!'],
      [dados.celular, 'O celular deve ter DDD e número!'],
    ]) {
      const digitos = somenteDigitos(valor);
      if (digitos && (digitos.length < 10 || digitos.length > 11)) {
        return mensagem;
      }
    }

    const cep = somenteDigitos(dados.cep);
    if (cep && cep.length !== 8) {
      return 'O CEP deve ter 8 dígitos!';
    }

    return null;
  }

  private montarRequisicao(): ClienteRequisicao {
    const dados = this.dados();
    const fisica = this.fisica();
    const texto = (valor: string): string | null => valor.trim() || null;
    const digitos = (valor: string): string | null => somenteDigitos(valor) || null;

    return {
      ativo: dados.ativo,
      bairro: texto(dados.bairro),
      celular: digitos(dados.celular),
      cep: digitos(dados.cep),
      cidade: texto(dados.cidade),
      complemento: texto(dados.complemento),
      dataNascimento: fisica ? dados.dataNascimento || null : null,
      documento: somenteDigitos(dados.documento),
      email: texto(dados.email),
      logradouro: texto(dados.logradouro),
      nome: dados.nome.trim(),
      nomeContato: fisica ? null : texto(dados.nomeContato),
      nomeFantasia: fisica ? null : texto(dados.nomeFantasia),
      numero: texto(dados.numero),
      sexo: fisica && dados.sexo !== '' ? dados.sexo : null,
      telefone: digitos(dados.telefone),
      tipo: dados.tipo as TipoDePessoa,
      uf: texto(dados.uf),
    };
  }
}
