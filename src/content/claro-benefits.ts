/** Claims are Claro's own, quoted from the linked page on `VERIFIED_ON`; none is independently measured. */
export interface Benefit {
  claim: string;
  source: string;
}

export const HOME_BENEFITS: Benefit[] = [
  {
    claim: 'Fibra óptica con planes de hasta 900 Mbps simétricos, sujeto a cobertura.',
    source: 'https://www.claro.com.co/personas/servicios/servicios-hogar/',
  },
  {
    claim: 'Claro informa que su fibra óptica llega a más de 7 millones de hogares.',
    source: 'https://www.claro.com.co/personas/servicios/servicios-hogar/internet/',
  },
  {
    claim: 'Internet, televisión y telefonía fija en un solo paquete y una sola factura.',
    source: 'https://www.claro.com.co/personas/servicios/servicios-hogar/',
  },
  {
    claim:
      'Claro video y Paramount+ incluidos en los servicios hogar, según las condiciones del plan.',
    source: 'https://www.claro.com.co/personas/servicios/servicios-hogar/',
  },
];

export const MOBILE_BENEFITS: Benefit[] = [
  {
    claim: 'Claro informa cobertura móvil en el 100 % de las cabeceras municipales del país.',
    source: 'https://www.claro.com.co/personas/servicios/servicios-moviles/cobertura/',
  },
  {
    claim: 'Mapa público de cobertura 4G y 5G para revisar tu zona antes de contratar.',
    source: 'https://www.claro.com.co/personas/servicios/servicios-moviles/cobertura/',
  },
];
