# Conciliación P2P

**Inteligencia artificial que convierte fotos y archivos en expedientes listos para auditoría.**

Sistema para operadores de activos virtuales (USDT/USDC) en Guatemala. Lee documentos con IA, valida cada operación y deja todo documentado: cliente, depósito, ganancia y factura. Sin digitar.

## 🤖 IA en el centro

El sistema usa **Claude Haiku**, de Anthropic, mediante la **Claude Platform API** para leer cualquier documento de la operación:

| Documento | Lo que la IA extrae |
|---|---|
| DPI y pasaporte | CUI, nombre, fechas, nacionalidad, zona MRZ |
| Comprobantes bancarios | Banco, titular, cuenta, monto, fecha, autorización |
| Facturas FEL | Serie, número, autorización, receptor, total |

La IA lee; el sistema verifica. Cada dato se valida contra la operación: dígito verificador del CUI, zona MRZ contra lo impreso, monto, cuenta y titular. Si algo no cuadra, lo marca.

## 🔐 Envío seguro de documentos

- **Del navegador a la API local:** las fotos nunca salen directo a internet desde el navegador; se suben a la API que corre en el equipo del operador.
- **De la API a Claude:** la API envía cada documento por HTTPS cifrado a la Claude Platform API, con el SDK oficial de Anthropic y una clave que vive solo en el `.env` del servidor, nunca en el navegador.
- **Solo lo necesario:** se envía la imagen o el PDF con las instrucciones de lectura; ningún otro dato del cliente ni de la operación.
- **Sin entrenamiento ni almacenamiento:** según la política de Anthropic para la API, los datos no se usan para entrenar modelos sin permiso expreso y, por defecto, no se conserva el contenido de las solicitudes.
- **Archivo original en casa:** el documento se guarda solo en el equipo del operador; a Claude se le pide leerlo, no guardarlo.

## ⚙️ Qué resuelve

- **Cero digitación:** importa las ventas de Binance P2P y las compras tal como las exportan las plataformas.
- **Expediente automático:** cada venta queda unida a su cliente, su depósito, su ganancia y su factura.
- **Ganancia al instante:** por venta, por día y por mes.
- **Facturación guiada:** datos listos para copiar al portal de la SAT; al subir el PDF, se registra solo.
- **Cumplimiento IVE/KYC:** alertas de clientes sin identificar, documentos vencidos, montos sobre umbral y fraccionamiento.
- **Documentos listos:** póliza contable, recibo de compra y declaración de origen de fondos en PDF.

## 👥 Para quién

Comerciantes P2P, casas de cambio pequeñas y su equipo administrativo o de cumplimiento. El mismo motor sirve para cualquier negocio que identifique clientes con DPI o reciba pagos con comprobante bancario.

## 📅 Un día de trabajo

| Paso | Acción |
|---|---|
| 1. 📥 Subir Excel | Ventas y compras del día |
| 2. 📷 Subir fotos | DPI y depósitos: la IA los lee y valida |
| 3. 🚨 Revisar alertas | Solo lo que necesita atención |
| 4. 🧾 Facturar | Tasa de compra, datos al SAT y PDF |

## 🗂️ Módulos

Mi día · Subir Excel · Subir fotos · Alertas · Facturas · Ventas · Compras · Clientes (KYC) · Saldos · Ganancias · Reporte diario · Póliza · Ingresos y egresos · Configuración

## 🛠️ Tecnologías

Angular 22 · Tailwind CSS 4 · Node.js · MySQL · Claude Platform API (Claude Haiku)

## 🚀 Instalación

```bash
npm install
npm start      # http://localhost:4200
```

Requiere Node.js 24.15+ y la API `p2p-api` en ejecución. La dirección de la API se configura en `src/environments/environment.ts`.

## 🔒 Privacidad

Sin claves ni datos en el repositorio. Los documentos de los clientes se guardan solo en el equipo del operador. Los ejemplos del código son ficticios.

## ⚠️ Aviso

Herramienta de apoyo; no sustituye la asesoría contable, tributaria o legal.

## 📄 Licencia

Uso privado. Todos los derechos reservados.
