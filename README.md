# De Tigo a Claro

Sitio estático que ayuda a una persona en Colombia a cambiarse de Tigo a Claro: genera la
petición a Claro (instalación, portabilidad y llamada de un asesor) y las solicitudes de
terminación para Tigo, con el destinatario legal correcto y la norma que las respalda. La persona
las envía desde su propio correo o WhatsApp.

Proyecto independiente, sin afiliación con Tigo ni con Claro.

## Garantías

- **Los datos no salen del navegador.** No hay servidor, base de datos, analítica ni cookies. El
  formulario se guarda en `localStorage`. La política de seguridad de contenido declarada en
  `astro.config.mjs` incluye `connect-src 'none'` y `form-action 'none'`, de modo que el navegador
  bloquea cualquier envío de datos desde la página.
- **Solo canales verificados.** Los destinatarios y canales de `src/lib/operators.ts` se leyeron
  en los sitios oficiales en la fecha `VERIFIED_ON`. Un canal que no se pueda confirmar no se
  publica.

## Desarrollo

Requiere Node.js 22.23 o superior.

```sh
npm ci
npm run dev           # servidor local
npm test              # pruebas de la lógica
npm run check         # tipos
npm run format:check  # formato
npm run build         # tipos + sitio en dist/
```

## Estructura

- `src/lib/operators.ts`: entidades legales y canales oficiales.
- `src/lib/templates.ts`: texto de cada solicitud y orden de envío.
- `src/lib/business-days.ts`: festivos de Colombia, plazo de respuesta y fecha de corte.
- `src/scripts/wizard.ts`: comportamiento del formulario.
- `src/content/claro-benefits.ts`: lo que Claro publica, con su fuente.

## Mantenimiento

Antes de cambiar un canal o una ventaja, confírmalo en el sitio oficial del operador y actualiza
`VERIFIED_ON`. Las normas citadas son la Resolución CRC 5050 de 2016 (artículos 2.1.8.3 y 2.1.8.4,
modificados por la Resolución CRC 8171 de 2026) y el artículo 54 de la Ley 1341 de 2009.

## Despliegue

Vercel detecta Astro y publica `dist/` sin configuración adicional. `vercel.json` añade las
cabeceras de seguridad.

## Licencia

MIT.
