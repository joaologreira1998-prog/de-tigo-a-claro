import { describe, expect, it } from 'vitest';
import type { SwitchRequest } from '../src/lib/request';
import { buildAppeal, buildLetters } from '../src/lib/templates';

const base: SwitchRequest = {
  home: true,
  mobile: true,
  keepNumber: true,
  provider: 'tigo',
  fullName: 'Ana Pérez',
  docType: 'CC',
  docNumber: '1020304050',
  email: 'ana@example.com',
  phone: '3001234567',
  homeContract: '987654',
  address: 'Calle 1 # 2-3',
  city: 'Medellín',
  cutoffDay: null,
  mobileLines: ['3001234567', '3017654321'],
};

describe('letters', () => {
  it('asks Claro first and never cancels a line that is being ported', () => {
    const letters = buildLetters(base);
    expect(letters.map((letter) => letter.id)).toEqual(['claro', 'tigo-hogar']);
    expect(letters[0]?.body).toContain(
      'portabilidad a Claro de las líneas móviles 3001234567, 3017654321',
    );
  });

  it('cancels the mobile lines only when the user gives up the number', () => {
    const letters = buildLetters({ ...base, home: false, keepNumber: false });
    expect(letters.map((letter) => letter.id)).toEqual(['claro', 'tigo-movil']);
    expect(letters[1]?.recipient).toBe('Colombia Móvil S.A.S. (Tigo)');
    expect(letters[1]?.body).toContain('perder los números');
    expect(letters[1]?.actions.map((action) => action.href)).toContain(
      'https://tigoonline.tigo.com.co/GestionPqrOnLineWEB/pages/inicio.jsf',
    );
    expect(letters[0]?.body).not.toContain('portabilidad');
  });

  it('addresses home termination to the fixed-services company with the contract and the holder', () => {
    const home = buildLetters(base)[1];
    expect(home?.recipient).toBe('UNE EPM Telecomunicaciones S.A. (Tigo)');
    expect(home?.body).toContain('contrato de servicios fijos No. 987654');
    expect(home?.body).toContain('Ana Pérez, con Cédula de ciudadanía No. 1020304050');
    expect(home?.actions.map((action) => action.href)).toContain('https://mi.tigo.com.co/pqr-co');
  });

  it('sends former Movistar customers to Colombia Telecomunicaciones and its portal', () => {
    const home = buildLetters({ ...base, provider: 'coltel' })[1];
    expect(home?.recipient).toBe('Colombia Telecomunicaciones S.A. E.S.P. BIC (Tigo)');
    expect(home?.actions.map((action) => action.href)).toContain(
      'https://www.tigo.com.co/pqr/coltel',
    );
  });

  it('offers the official PQR WhatsApp with the letter only where Tigo publishes it', () => {
    const labels = (provider: 'tigo' | 'coltel') =>
      buildLetters({ ...base, provider })[1]?.actions.map((action) => action.label);
    expect(labels('tigo')).toContain('Enviar esta PQR por WhatsApp');
    expect(labels('coltel')).not.toContain('Enviar esta PQR por WhatsApp');
  });

  it('uses singular wording for a single line', () => {
    const claro = buildLetters({ ...base, mobileLines: ['3001234567'] })[0];
    expect(claro?.body).toContain(
      'la línea móvil 3001234567, de la que soy titular, conservando el número',
    );
  });
});

describe('appeal', () => {
  it('references the CUN and the original recipient', () => {
    const home = buildLetters(base)[1];
    if (!home) throw new Error('home letter missing');
    const appeal = buildAppeal(base, home, '4433000012345678');
    expect(appeal.subject).toContain('CUN 4433000012345678');
    expect(appeal.body).toContain('UNE EPM Telecomunicaciones S.A. (Tigo)');
  });
});
