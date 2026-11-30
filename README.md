# Conciliación P2P

**Del archivo de Binance al expediente listo para auditoría, sin digitar.**

Conciliación P2P es la aplicación web de un sistema creado para quien compra y vende activos virtuales (USDT/USDC) directamente con personas en Guatemala. Convierte el trabajo administrativo que hay detrás de cada operación (identificar al cliente, comprobar que el dinero llegó, calcular la ganancia, facturar y dejar todo documentado) en un flujo de pocos minutos al día.

Este repositorio contiene el frontend. La lógica, la base de datos y la lectura de documentos con inteligencia artificial están en el repositorio `p2p-api`.

## 🧩 El problema

Una operación P2P dura minutos, pero su respaldo puede tomar mucho más. Por cada venta hay que:

- saber quién es el cliente y guardar la foto de su DPI, frente y reverso;
- comprobar que el depósito llegó, por el monto correcto y desde una cuenta a su nombre;
- calcular cuánto se ganó en esa operación;
- emitir la factura en el portal de la SAT y guardarla;
- y tener todo localizable el día que la IVE, la SAT o el banco pregunten por una operación.

Con decenas de operaciones a la semana, este trabajo suele terminar repartido entre carpetas de fotos, hojas de Excel y la memoria del operador. Ahí aparecen los errores, los olvidos y los expedientes incompletos.

## ⚙️ La solución

El sistema hace el trabajo pesado y deja al operador las decisiones:

- **Lee las operaciones.** Se sube el archivo de ventas de Binance P2P y el de compras tal como los exportan las plataformas. Cada operación queda registrada una sola vez, aunque el archivo se suba varias veces.
- **Lee los documentos.** Se sueltan las fotos del DPI, del pasaporte o del depósito y Claude Haiku, a través de la Claude Platform API, extrae los datos: CUI, nombre, fechas, banco, cuenta, monto y referencia. El sistema no se queda con lo que lee el modelo: valida el dígito verificador del CUI, compara la zona MRZ con los datos impresos y revisa que el monto, la cuenta y el titular coincidan con la operación.
- **Arma el expediente.** Cada venta queda unida a su cliente, a sus documentos, a su ganancia y a su factura. Cada compra queda unida a su comprobante de pago.
- **Calcula la ganancia.** El operador escribe la tasa a la que compró y el sistema calcula costo y ganancia de cada venta, por día y por mes.
- **Prepara la factura.** Muestra el CUI del receptor, el total sobre la ganancia, el concepto y el nombre del archivo, listos para copiar al portal de la SAT. Al subir el PDF de la factura, la lee y la registra sola.
- **Avisa lo que falta.** Señala clientes sin identificar, documentos vencidos, montos sobre los umbrales, posibles fraccionamientos y ventas sin facturar.
- **Genera la documentación.** Reporte diario, póliza contable, ingresos y egresos, recibo de compra con el comprobante bancario y declaración de origen de fondos, listos para imprimir o guardar en PDF.

## 👥 Para quién es

- **Comerciantes P2P y casas de cambio pequeñas** que operan en Binance u otras plataformas y necesitan orden, control de su ganancia y respaldo de cada operación.
- **El personal administrativo** que hoy digita operaciones, revisa depósitos y emite facturas.
- **El oficial de cumplimiento o el contador** que necesita encontrar el expediente de cualquier operación en segundos.

El mismo principio sirve para cualquier negocio que reciba pagos con comprobante bancario y deba identificar a sus clientes con DPI: el sistema lee el documento, lo valida y lo archiva.

## 📅 Un día de trabajo

| Paso | Qué hace el operador | Qué hace el sistema |
|---|---|---|
| 1. 📥 Subir Excel | Sube los archivos de ventas y compras del día. | Registra cada operación, separa la nota de cada compra (autorización, bancos, cuenta, beneficiario) e ignora lo que ya existía. |
| 2. 📷 Subir fotos | Arrastra las fotos del DPI y del depósito de cada venta. | Lee cada documento, crea o completa al cliente y comprueba que el depósito cuadre con la venta. |
| 3. 🚨 Revisar alertas | Atiende lo que el sistema marca. | Explica cada alerta y qué hacer con ella. |
| 4. 🧾 Facturar | Escribe la tasa de compra, copia los datos al portal de la SAT y sube el PDF. | Calcula la ganancia, prepara los datos de la factura y la registra al leer el PDF. |

La pantalla **Mi día** muestra el avance del día y lo que queda pendiente.

## 🗂️ Módulos

| Módulo | Para qué sirve |
|---|---|
| Mi día | Resumen del día: ventas, ganancia, compras, saldo por aplicar y pendientes. |
| Subir Excel | Carga de los archivos de ventas y compras, con el resultado de cada fila. |
| Subir fotos | Carga por lote de DPI, pasaportes y depósitos, con lo que se leyó y lo que se validó en cada archivo. |
| Alertas | Operaciones con observaciones de cumplimiento IVE/KYC. |
| Facturas | Ventas pendientes de facturar y facturas emitidas. |
| Ventas | Búsqueda instantánea por monto, orden, cliente o banco; tasa de compra editable; ganancia; datos y PDF de la factura. |
| Compras | Búsqueda instantánea; comprobante de pago por compra; recibo de compra y declaración de origen de fondos imprimibles. |
| Clientes (KYC) | Expediente de cada cliente con sus documentos, cuentas y operaciones. |
| Saldos | Saldo diario por banco y billetera, con tabla y gráfica. |
| Ganancias | Ganancia por día y acumulada, con gráfica. |
| Reporte diario y póliza | Detalle del día y póliza contable de partida doble. |
| Ingresos y egresos | Flujo del mes, día por día y por banco. |
| Configuración | Fecha de inicio de control, umbrales de alertas, régimen fiscal, concepto de factura y datos del titular. |

## 🏷️ Cómo nombrar los documentos

| Archivo | Contenido |
|---|---|
| `orden_dpi_F.jpg` | DPI o pasaporte, frente |
| `orden_dpi_R.jpg` | DPI, reverso |
| `orden_dpi_D.jpg` | Comprobante de depósito |
| `orden_dpi_FACTURA.pdf` | Factura FEL |
| `idTransaccion.jpg` o `autorizacion.jpg` | Comprobante de pago de una compra |

La aplicación muestra el nombre exacto de cada archivo con un botón para copiarlo.

## 🛠️ Tecnologías

- Angular 22 con componentes independientes y signals
- Tailwind CSS 4
- Gráficas en SVG, sin librerías externas
- Lectura de documentos con Claude Haiku mediante la Claude Platform API (en `p2p-api`)

## 🚀 Instalación

Requisitos: Node.js 24.15 o superior y la API `p2p-api` en ejecución.

```bash
npm install
npm start
```

La aplicación queda disponible en `http://localhost:4200`. La dirección de la API se configura en `src/environments/environment.ts`.

## 📁 Estructura

```
src/app/
  app.ts / app.html     Menú lateral y avisos
  app.routes.ts         Una ruta por pantalla
  core/                 Fechas, avisos, errores, CSV y montos en letras
  models/               Tipos de datos, uno por recurso
  services/             Comunicación con la API, uno por recurso
  shared/               Componentes reutilizables
  pages/<pantalla>/     Cada pantalla con su .ts y su .html
```

## 🔒 Privacidad

Esta aplicación no guarda claves ni datos: todo vive en la API y en la base de datos local del operador. El repositorio no contiene información de clientes ni de operaciones; los ejemplos de la interfaz y del código son ficticios.

## ⚠️ Aviso

Las pólizas, recibos y declaraciones que genera el sistema son herramientas de apoyo y no sustituyen la asesoría contable, tributaria o legal.

## 📄 Licencia

Uso privado. Todos los derechos reservados.
