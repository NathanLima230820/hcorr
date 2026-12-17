import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { hcorr, version } from '../../../../package.json';
import { lerSemver } from './semver';
import { ServicoDeVersao } from './servico-de-versao';

describe('ServicoDeVersao', () => {
  let controlador: HttpTestingController;
  let servico: ServicoDeVersao;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    controlador = TestBed.inject(HttpTestingController);
    servico = TestBed.inject(ServicoDeVersao);
  });

  it('a versão da tela e a API mínima devem vir do package.json em semver', () => {
    expect(servico.versaoDoFrontend).toBe(version);
    expect(servico.apiMinima).toBe(hcorr.apiMinima);
    expect(lerSemver(servico.versaoDoFrontend)).not.toBeNull();
    expect(lerSemver(servico.apiMinima)).not.toBeNull();
  });

  it('sem versão da API conhecida não deve bloquear', () => {
    expect(servico.versaoDaApi()).toBeNull();
    expect(servico.incompativel()).toBe(false);
  });

  it('API igual à mínima deve ser compatível', () => {
    servico.registrar(servico.apiMinima);

    expect(servico.incompativel()).toBe(false);
  });

  it('API de outro major deve ser incompatível', () => {
    servico.registrar(`${servico.majorExigido + 1}.0.0`);

    expect(servico.incompativel()).toBe(true);
  });

  it('API mais velha que a mínima deve ser incompatível', () => {
    servico.registrar(`${servico.majorExigido}.0.0`);
    const minima = lerSemver(servico.apiMinima);
    const esperado = minima !== null && (minima.minor > 0 || minima.patch > 0);

    expect(servico.incompativel()).toBe(esperado);
  });

  it('carregar deve ler o /status uma vez só e registrar a versão', () => {
    servico.carregar();
    servico.carregar();

    controlador.expectOne('/status').flush({ versao: servico.apiMinima });

    servico.carregar();
    controlador.expectNone('/status');
    expect(servico.versaoDaApi()).toBe(servico.apiMinima);
  });

  it('falha no /status deve mostrar indisponível e não bloquear', () => {
    servico.carregar();
    controlador.expectOne('/status').flush(null, { status: 503, statusText: 'Indisponível' });

    expect(servico.versaoDaApi()).toBe('indisponível');
    expect(servico.incompativel()).toBe(false);
  });

  it('cabeçalho vazio não deve apagar a versão já conhecida', () => {
    servico.registrar('1.1.0');
    servico.registrar(null);

    expect(servico.versaoDaApi()).toBe('1.1.0');
  });
});
