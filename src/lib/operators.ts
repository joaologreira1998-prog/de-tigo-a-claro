/** Every value below was read on the operator's own site on this date; re-verify before changing. */
export const VERIFIED_ON = '2026-12-16';

export const TIGO = {
  /** Shown on tigo.com.co as "Canal Terminación contratos" (art. 2.1.8.4, Resolución CRC 5050 de 2016). */
  terminationWhatsApp: '573004385702',
  phones:
    '*300 desde una línea Tigo, 01 8000 42 22 22 desde un fijo Tigo o 604 444 4141 desde cualquier operador',
  source: 'https://www.tigo.com.co/',
  providers: {
    tigo: {
      homeEntity: 'UNE EPM Telecomunicaciones S.A.',
      mobileEntity: 'Colombia Móvil S.A.S.',
      homePqrPortal: 'https://mi.tigo.com.co/pqr-co',
      mobilePqrPortal: 'https://tigoonline.tigo.com.co/GestionPqrOnLineWEB/pages/inicio.jsf',
      pqrWhatsApp: '573003330000',
    },
    coltel: {
      homeEntity: 'Colombia Telecomunicaciones S.A. E.S.P. BIC',
      mobileEntity: 'Colombia Telecomunicaciones S.A. E.S.P. BIC',
      homePqrPortal: 'https://www.tigo.com.co/pqr/coltel',
      mobilePqrPortal: 'https://www.tigo.com.co/pqr/coltel',
      pqrWhatsApp: null,
    },
  },
} as const;

export const CLARO = {
  entity: 'Comunicación Celular S.A. Comcel S.A.',
  pqrEmail: 'solucionesclaro@claro.com.co',
  homeSalesWhatsApp: '573205000000',
  whatsApp: '573112000000',
  phones: '01 8000 34 18 18 o *611 desde una línea Claro',
  homeCoverage: 'https://www.claro.com.co/personas/servicios/servicios-hogar/cobertura/',
  mobileCoverage: 'https://www.claro.com.co/personas/servicios/servicios-moviles/cobertura/',
  source: 'https://www.claro.com.co/personas/legal-y-regulatorio/pqr/',
} as const;
