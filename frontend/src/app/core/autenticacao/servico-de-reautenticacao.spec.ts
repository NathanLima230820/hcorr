import { ServicoDeReautenticacao } from './servico-de-reautenticacao';

describe('ServicoDeReautenticacao', () => {
  let servico: ServicoDeReautenticacao;

  beforeEach(() => {
    servico = new ServicoDeReautenticacao();
  });

  it('deve começar sem solicitação', () => {
    expect(servico.estaSolicitada()).toBe(false);
  });

  it('solicitar deve marcar a pendência', () => {
    void servico.solicitar();

    expect(servico.estaSolicitada()).toBe(true);
  });

  it('chamadas simultâneas devem compartilhar a mesma pendência', () => {
    const primeira = servico.solicitar();
    const segunda = servico.solicitar();

    expect(primeira).toBe(segunda);
  });

  it('reautenticou deve resolver a pendência e limpar o estado', async () => {
    const pendencia = servico.solicitar();

    servico.reautenticou();

    await expect(pendencia).resolves.toBeUndefined();
    expect(servico.estaSolicitada()).toBe(false);
  });

  it('desistiu deve rejeitar a pendência com mensagem em pt-br', async () => {
    const pendencia = servico.solicitar();

    servico.desistiu();

    await expect(pendencia).rejects.toThrow('Sessão encerrada!');
    expect(servico.estaSolicitada()).toBe(false);
  });

  it('após concluir, uma nova solicitação deve criar outra pendência', () => {
    const primeira = servico.solicitar();
    servico.reautenticou();

    const segunda = servico.solicitar();

    expect(segunda).not.toBe(primeira);
    expect(servico.estaSolicitada()).toBe(true);
  });
});
