import {
  addBusinessDays,
  PQR_RESPONSE_BUSINESS_DAYS,
  terminationCutoff,
  type IsoDate,
} from '../lib/business-days';
import { calendarEvent } from '../lib/links';
import {
  DOC_TYPES,
  isDocType,
  isMobileNumber,
  parseMobileLines,
  readRequest,
  type SwitchRequest,
} from '../lib/request';
import { buildAppeal, buildLetters, type Letter } from '../lib/templates';

const FIELDS_KEY = 'tigo-to-claro:fields';
const TRACKING_KEY = 'tigo-to-claro:tracking';

function need<T extends Element>(root: ParentNode, selector: string, type: new () => T): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) throw new Error(`Missing element: ${selector}`);
  return element;
}

const form = need(document, '#wizard', HTMLFormElement);
const result = need(document, '#resultado', HTMLElement);
const steps = need(document, '#steps', HTMLOListElement);
const stepTemplate = need(document, '#step-template', HTMLTemplateElement);
const home = need(form, 'input[name="home"]', HTMLInputElement);
const mobile = need(form, 'input[name="mobile"]', HTMLInputElement);
const docType = need(form, 'select[name="docType"]', HTMLSelectElement);
const docNumber = need(form, 'input[name="docNumber"]', HTMLInputElement);
const mobileLines = need(form, 'textarea[name="mobileLines"]', HTMLTextAreaElement);

const dateFormat = new Intl.DateTimeFormat('es-CO', { dateStyle: 'full', timeZone: 'UTC' });
const formatDate = (iso: IsoDate): string => dateFormat.format(new Date(`${iso}T00:00:00Z`));

function today(): IsoDate {
  const now = new Date();
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function syncForm(): void {
  for (const group of form.querySelectorAll<HTMLFieldSetElement>('fieldset[data-when]')) {
    const active = group.dataset['when'] === 'home' ? home.checked : mobile.checked;
    group.hidden = !active;
    group.disabled = !active;
  }
  if (isDocType(docType.value)) docNumber.pattern = DOC_TYPES[docType.value].pattern;
  home.setCustomValidity(home.checked || mobile.checked ? '' : 'Elige al menos un servicio.');
  const lines = parseMobileLines(mobileLines.value);
  mobileLines.setCustomValidity(
    lines.length > 0 && lines.every(isMobileNumber)
      ? ''
      : 'Cada línea debe tener 10 dígitos y empezar por 3.',
  );
}

function restoreFields(): void {
  for (const [name, value] of new URLSearchParams(localStorage.getItem(FIELDS_KEY) ?? '')) {
    const control = form.elements.namedItem(name);
    if (control instanceof RadioNodeList) control.value = value;
    else if (control instanceof HTMLInputElement && control.type === 'checkbox')
      control.checked = true;
    else if (
      control instanceof HTMLInputElement ||
      control instanceof HTMLSelectElement ||
      control instanceof HTMLTextAreaElement
    )
      control.value = value;
  }
}

function saveFields(data: FormData): void {
  const fields = new URLSearchParams();
  for (const [name, value] of data) if (typeof value === 'string') fields.append(name, value);
  localStorage.setItem(FIELDS_KEY, fields.toString());
}

function copyOnClick(button: HTMLButtonElement, source: HTMLElement): void {
  const label = button.textContent;
  button.addEventListener('click', async () => {
    await navigator.clipboard.writeText(source.textContent);
    button.textContent = 'Copiado';
    setTimeout(() => (button.textContent = label), 2000);
  });
}

function renderStep(
  letter: Letter,
  request: SwitchRequest,
  tracking: URLSearchParams,
): DocumentFragment {
  const fragment = document.importNode(stepTemplate.content, true);
  const slot = <T extends Element>(name: string, type: new () => T): T =>
    need(fragment, `[data-slot="${name}"]`, type);

  slot('title', HTMLElement).textContent = letter.title;
  slot('recipient', HTMLElement).textContent = letter.recipient;
  slot('note', HTMLElement).textContent = letter.note;
  const body = slot('body', HTMLPreElement);
  body.textContent = letter.body;
  copyOnClick(slot('copy', HTMLButtonElement), body);

  slot('actions', HTMLUListElement).replaceChildren(
    ...letter.actions.map((action) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = action.href;
      link.textContent = action.label;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      if (action.copiesLetter)
        link.addEventListener('click', () => void navigator.clipboard.writeText(letter.body));
      item.append(link);
      if (action.hint) {
        const hint = document.createElement('span');
        hint.className = 'hint';
        hint.textContent = action.hint;
        item.append(hint);
      }
      return item;
    }),
  );

  if (letter.kind === 'termination' && request.cutoffDay !== null) {
    const { cutoff, lastRequestDay } = terminationCutoff(today(), request.cutoffDay);
    const cutoffNote = slot('cutoff', HTMLElement);
    cutoffNote.textContent = `Si la radicas a más tardar el ${formatDate(lastRequestDay)}, el contrato termina el ${formatDate(cutoff)}. Después de esa fecha pagas un mes más.`;
    cutoffNote.hidden = false;
  }

  const sent = slot('sent', HTMLInputElement);
  const cun = slot('cun', HTMLInputElement);
  const deadline = slot('deadline', HTMLElement);
  const reminder = slot('reminder', HTMLAnchorElement);
  const appeal = slot('appeal', HTMLPreElement);
  slot('appeal-box', HTMLDetailsElement).hidden = letter.kind !== 'termination';
  copyOnClick(slot('copy-appeal', HTMLButtonElement), appeal);
  sent.max = today();
  sent.value = tracking.get(`${letter.id}.sent`) ?? '';
  cun.value = tracking.get(`${letter.id}.cun`) ?? '';

  const updateTracking = (): void => {
    tracking.set(`${letter.id}.sent`, sent.value);
    tracking.set(`${letter.id}.cun`, cun.value);
    localStorage.setItem(TRACKING_KEY, tracking.toString());
    appeal.textContent = buildAppeal(request, letter, cun.value.trim()).body;
    reminder.hidden = sent.value === '';
    if (sent.value === '') {
      deadline.textContent = '';
      return;
    }
    const due = addBusinessDays(sent.value, PQR_RESPONSE_BUSINESS_DAYS);
    deadline.textContent = `Deben responderte a más tardar el ${formatDate(due)}. Si no lo hacen, la solicitud se entiende resuelta a tu favor.`;
    const event = calendarEvent(
      `Vence el plazo de respuesta: ${letter.title}`,
      due,
      `Destinatario: ${letter.recipient}\nCUN: ${cun.value.trim() || 'sin registrar'}`,
    );
    reminder.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(event)}`;
  };
  sent.addEventListener('input', updateTracking);
  cun.addEventListener('input', updateTracking);
  updateTracking();

  return fragment;
}

function render(request: SwitchRequest): void {
  const tracking = new URLSearchParams(localStorage.getItem(TRACKING_KEY) ?? '');
  steps.replaceChildren(
    ...buildLetters(request).map((letter) => renderStep(letter, request, tracking)),
  );
  result.hidden = false;
}

form.addEventListener('input', syncForm);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  saveFields(data);
  render(readRequest(data));
  result.scrollIntoView({ behavior: 'smooth' });
});

need(document, '#print', HTMLButtonElement).addEventListener('click', () => window.print());
need(document, '#clear', HTMLButtonElement).addEventListener('click', () => {
  localStorage.removeItem(FIELDS_KEY);
  localStorage.removeItem(TRACKING_KEY);
  form.reset();
  syncForm();
  steps.replaceChildren();
  result.hidden = true;
  form.scrollIntoView({ behavior: 'smooth' });
});

restoreFields();
syncForm();
if (localStorage.getItem(FIELDS_KEY) !== null && form.checkValidity()) {
  render(readRequest(new FormData(form)));
}
