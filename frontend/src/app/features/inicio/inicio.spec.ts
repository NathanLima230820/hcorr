import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { Inicio } from './inicio';

describe('Inicio', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Inicio],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  it('deve avisar que está consultando antes da resposta', async () => {
    const fixture = TestBed.createComponent(Inicio);
    await fixture.whenStable();

    controlador.expectOne('/status');

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.textContent).toContain('Consultando a API');
  });

  it('deve exibir aplicação, versão e perfil devolvidos pela API', async () => {
    const fixture = TestBed.createComponent(Inicio);
    await fixture.whenStable();

    controlador.expectOne('/status').flush({
      aplicacao: 'hcorr',
      instante: '2026-12-03T08:30:00',
      perfil: 'dev',
      versao: '1.0.0',
    });
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.textContent).toContain('hcorr');
    expect(elemento.textContent).toContain('1.0.0');
    expect(elemento.textContent).toContain('dev');
    expect(elemento.textContent).toContain('03/12/2026 08:30:00');
  });

  it('deve exibir a mensagem de erro em um alerta acessível', async () => {
    const fixture = TestBed.createComponent(Inicio);
    await fixture.whenStable();

    controlador.expectOne('/status').error(new ProgressEvent('error'));
    await fixture.whenStable();

    const alerta = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alerta?.textContent).toContain(
      'Não foi possível falar com o servidor. Verifique se a API está no ar!',
    );
  });
});
