export const DOC_TYPES = {
  CC: { label: 'Cédula de ciudadanía', pattern: '\\d{6,10}' },
  CE: { label: 'Cédula de extranjería', pattern: '\\d{5,10}' },
  PPT: { label: 'Permiso por Protección Temporal', pattern: '\\d{5,10}' },
  PA: { label: 'Pasaporte', pattern: '[A-Za-z0-9]{5,15}' },
  NIT: { label: 'NIT', pattern: '\\d{9,10}' },
} as const;

export type DocType = keyof typeof DOC_TYPES;
export const isDocType = (value: string): value is DocType => value in DOC_TYPES;

/** Colombian mobile number: 10 digits starting with 3. */
export const MOBILE_PATTERN = '3\\d{9}';
const MOBILE_RE = new RegExp(`^${MOBILE_PATTERN}$`);
export const isMobileNumber = (value: string): boolean => MOBILE_RE.test(value);

/** `coltel` is the former Movistar, still billed by Colombia Telecomunicaciones. */
export type TigoProvider = 'tigo' | 'coltel';

export interface SwitchRequest {
  home: boolean;
  mobile: boolean;
  keepNumber: boolean;
  provider: TigoProvider;
  fullName: string;
  docType: DocType;
  docNumber: string;
  email: string;
  phone: string;
  homeContract: string;
  address: string;
  city: string;
  cutoffDay: number | null;
  mobileLines: string[];
}

/** Splits free text into phone numbers, dropping separators and the +57 country code. */
export function parseMobileLines(raw: string): string[] {
  return raw
    .split(/[,;\n]+/)
    .map((entry) => entry.replace(/\D/g, '').replace(/^57(?=\d{10}$)/, ''))
    .filter((digits) => digits !== '');
}

export function readRequest(data: FormData): SwitchRequest {
  const text = (name: string): string => {
    const value = data.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };
  const docType = text('docType');
  const cutoffDay = Number(text('cutoffDay'));
  return {
    home: data.has('home'),
    mobile: data.has('mobile'),
    keepNumber: text('keepNumber') !== 'no',
    provider: text('provider') === 'coltel' ? 'coltel' : 'tigo',
    fullName: text('fullName'),
    docType: isDocType(docType) ? docType : 'CC',
    docNumber: text('docNumber'),
    email: text('email'),
    phone: text('phone'),
    homeContract: text('homeContract'),
    address: text('address'),
    city: text('city'),
    cutoffDay: cutoffDay >= 1 && cutoffDay <= 31 ? cutoffDay : null,
    mobileLines: parseMobileLines(text('mobileLines')),
  };
}
