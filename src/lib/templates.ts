import { gmailLink, mailtoLink, outlookLink, whatsAppLink } from './links';
import { CLARO, TIGO } from './operators';
import { DOC_TYPES, type SwitchRequest } from './request';

export interface LetterAction {
  label: string;
  href: string;
  hint?: string;
  /** Copy the letter to the clipboard on click, for channels that cannot be pre-filled. */
  copiesLetter?: true;
}

export interface Letter {
  id: 'claro' | 'tigo-hogar' | 'tigo-movil';
  /** Terminations can be appealed before the SIC; a sales request cannot. */
  kind: 'request' | 'termination';
  title: string;
  recipient: string;
  subject: string;
  body: string;
  note: string;
  actions: LetterAction[];
}

const identity = (request: SwitchRequest): string =>
  `${request.fullName}, con ${DOC_TYPES[request.docType].label} No. ${request.docNumber}`;

const signature = (request: SwitchRequest): string =>
  `${request.fullName}
${DOC_TYPES[request.docType].label} No. ${request.docNumber}
Correo: ${request.email}
Celular: ${request.phone}`;

const plural = (count: number, one: string, many: string): string => (count === 1 ? one : many);

function claroLetter(request: SwitchRequest): Letter {
  const lines = request.mobileLines;
  const items: string[] = [];
  const summary: string[] = [];
  if (request.home) {
    items.push(
      `La instalación de servicios hogar en ${request.address}, ${request.city}, previa verificación de cobertura.`,
    );
    summary.push(`contratar servicios hogar en ${request.city}`);
  }
  if (request.mobile && request.keepNumber) {
    items.push(
      `La portabilidad a Claro de ${plural(lines.length, 'la línea móvil', 'las líneas móviles')} ${lines.join(', ')}, de ${plural(lines.length, 'la', 'las')} que soy titular, conservando ${plural(lines.length, 'el número', 'los números')}.`,
    );
    summary.push(
      `portar ${plural(lines.length, 'mi línea', 'mis líneas')} ${lines.join(', ')} conservando ${plural(lines.length, 'el número', 'los números')}`,
    );
  }
  if (request.mobile && !request.keepNumber) {
    items.push('La contratación de servicio móvil con número nuevo.');
    summary.push('contratar servicio móvil con número nuevo');
  }
  items.push(
    `Que un asesor me llame al ${request.phone} para informarme planes, precio total, permanencia y fecha de instalación o activación antes de aceptar cualquier contrato.`,
    `Radicar esta petición y enviarme el Código Único Numérico (CUN) al correo ${request.email}.`,
  );
  const subject = 'Petición: contratación de servicios y contacto de un asesor';
  const body = `Señores
${CLARO.entity} (Claro)

Asunto: ${subject}

Yo, ${identity(request)}, solicito:

${items.map((item, index) => `${index + 1}. ${item}`).join('\n')}

Cordialmente,

${signature(request)}`;
  const chat = `Hola. Quiero ${summary.join(' y ')}. ¿Me puede llamar un asesor al ${request.phone}?`;
  return {
    id: 'claro',
    kind: 'request',
    title: 'Pide a Claro la instalación y la llamada de un asesor',
    recipient: `${CLARO.entity} (Claro)`,
    subject,
    body,
    note: request.home
      ? 'Haz esto primero y espera a tener Claro instalado antes de cancelar Tigo, para no quedarte sin internet.'
      : 'Haz esto primero. La portabilidad la tramita Claro; no canceles la línea en Tigo.',
    actions: [
      {
        label: 'Pedir la llamada por WhatsApp',
        href: whatsAppLink(request.home ? CLARO.homeSalesWhatsApp : CLARO.whatsApp, chat),
      },
      { label: 'Enviar la petición con Gmail', href: gmailLink(CLARO.pqrEmail, subject, body) },
      { label: 'Enviar la petición con Outlook', href: outlookLink(CLARO.pqrEmail, subject, body) },
      { label: 'Enviar con otra app de correo', href: mailtoLink(CLARO.pqrEmail, subject, body) },
      {
        label: 'Revisar cobertura',
        href: request.home ? CLARO.homeCoverage : CLARO.mobileCoverage,
      },
    ],
  };
}

function tigoTermination(
  request: SwitchRequest,
  id: 'tigo-hogar' | 'tigo-movil',
  entity: string,
  contract: string,
  portal: { pqrPortal: string; pqrWhatsApp: string | null },
  requests: string[],
): Omit<Letter, 'title' | 'note'> {
  const subject = `Solicitud de terminación ${contract}`;
  const body = `Señores
${entity} (Tigo)

Asunto: ${subject}

Yo, ${identity(request)}, titular ${contract}, solicito la terminación del contrato y la cancelación de todos los servicios asociados, conforme a los artículos 2.1.8.3 y 2.1.8.4 de la Resolución CRC 5050 de 2016, modificados por la Resolución CRC 8171 de 2026.

Solicito:

${[
  'Radicar esta solicitud como PQR e informarme el Código Único Numérico (CUN).',
  'Confirmar por escrito la fecha efectiva de terminación, que corresponde al próximo corte de facturación.',
  ...requests,
  'No facturar servicios posteriores a la fecha de terminación.',
  `Responder al correo ${request.email}.`,
]
  .map((item, index) => `${index + 1}. ${item}`)
  .join('\n')}

Cordialmente,

${signature(request)}`;
  return {
    id,
    kind: 'termination',
    recipient: `${entity} (Tigo)`,
    subject,
    body,
    actions: [
      {
        label: 'Abrir el canal de terminación de Tigo',
        href: whatsAppLink(TIGO.terminationWhatsApp, 'Hola. Quiero cancelar mi servicio.'),
        hint: 'El chat valida tu identidad con un código y te entrega el CUN.',
      },
      ...(portal.pqrWhatsApp === null
        ? []
        : [
            {
              label: 'Enviar esta PQR por WhatsApp',
              href: whatsAppLink(portal.pqrWhatsApp, body),
              hint: 'Abre el canal oficial de PQR con el texto ya escrito.',
            },
          ]),
      {
        label: 'Radicar la PQR en el portal de Tigo',
        href: portal.pqrPortal,
        hint: 'Al abrirlo copiamos el texto: pégalo en el formulario.',
        copiesLetter: true,
      },
    ],
  };
}

/** Letters in the order the user should send them: the new service first, cancellations after. */
export function buildLetters(request: SwitchRequest): Letter[] {
  const provider = TIGO.providers[request.provider];
  const letters: Letter[] = [claroLetter(request)];
  if (request.home) {
    letters.push({
      ...tigoTermination(
        request,
        'tigo-hogar',
        provider.homeEntity,
        `del contrato de servicios fijos No. ${request.homeContract}`,
        { pqrPortal: provider.homePqrPortal, pqrWhatsApp: provider.pqrWhatsApp },
        ['Programar la recolección sin costo de los equipos de su propiedad (numeral 2.1.8.3.6).'],
      ),
      title: 'Cancela tus servicios hogar de Tigo',
      note: 'Envíala cuando Claro ya esté instalado. Tigo debe recoger los equipos sin costo y no puede exigirte requisitos adicionales.',
    });
  }
  if (request.mobile && !request.keepNumber) {
    const lines = request.mobileLines;
    letters.push({
      ...tigoTermination(
        request,
        'tigo-movil',
        provider.mobileEntity,
        `${plural(lines.length, 'de la línea móvil', 'de las líneas móviles')} ${lines.join(', ')}`,
        { pqrPortal: provider.mobilePqrPortal, pqrWhatsApp: provider.pqrWhatsApp },
        [
          `Tener en cuenta que conozco que la terminación implica perder ${plural(lines.length, 'el número', 'los números')}.`,
        ],
      ),
      title: 'Cancela tus líneas móviles de Tigo',
      note: 'Al cancelar pierdes el número para siempre. Si quieres conservarlo, vuelve atrás y elige portabilidad.',
    });
  }
  return letters;
}

export function buildAppeal(
  request: SwitchRequest,
  letter: Letter,
  cun: string,
): { subject: string; body: string } {
  const reference = cun ? `CUN ${cun}` : 'CUN (escríbelo aquí)';
  const subject = `Recurso de reposición y en subsidio de apelación: ${reference}`;
  return {
    subject,
    body: `Señores
${letter.recipient}

Asunto: ${subject}

Yo, ${identity(request)}, interpongo recurso de reposición y en subsidio de apelación ante la Superintendencia de Industria y Comercio contra la decisión tomada sobre mi solicitud de terminación de contrato radicada con ${reference}.

Motivos: el artículo 2.1.8.3 de la Resolución CRC 5050 de 2016 me permite terminar el contrato en cualquier momento y prohíbe al operador exigir documentos o requisitos adicionales.

Solicito revocar la decisión, terminar el contrato desde el corte de facturación que correspondía a la fecha de mi solicitud y abstenerse de facturar servicios posteriores.

Cordialmente,

${signature(request)}`,
  };
}
