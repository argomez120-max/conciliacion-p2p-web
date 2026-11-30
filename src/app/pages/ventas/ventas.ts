import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { VentasService } from '../../services/ventas.service';
import { Venta } from '../../models/venta.model';
import { hoy, inicioDeMes } from '../../core/fechas';
import { AvisosService } from '../../core/avisos.service';
import { FacturasService } from '../../services/facturas.service';
import { ParametrosService } from '../../services/parametros.service';
import { DocumentosService } from '../../services/documentos.service';
import { Validacion } from '../../models/documento.model';
import { Copiar } from '../../shared/copiar';

@Component({
  selector: 'app-ventas',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink, Copiar],
  templateUrl: './ventas.html',
})
export class Ventas implements OnInit {
  private ventas = inject(VentasService);
  private avisos = inject(AvisosService);
  private facturas = inject(FacturasService);
  private parametros = inject(ParametrosService);
  private documentos = inject(DocumentosService);

  subiendoFactura = signal(false);
  resultadoFactura = signal<Validacion[] | null>(null);

  /** A quién se factura: el CUI del cliente (para personas el CUI es el NIT); su NIT si lo tiene registrado; si no, CF. */
  nitReceptor(v: Venta) {
    return v.dpi || v.cliente_nit || 'CF';
  }

  /** Nombre del PDF de la factura: orden_dpi_FACTURA (sin extensión; al guardar se agrega .pdf). */
  nombrePdfFactura(v: Venta) {
    return `${v.order_number}_${v.dpi || 'XXXXXXXXXXXXX'}_FACTURA`;
  }

  urlPdf(id: number) {
    return this.documentos.urlArchivo(id);
  }

  /** Sube el PDF de la factura: se guarda, Claude lo lee y si cuadra queda registrada como emitida. */
  subirFactura(v: Venta, e: Event) {
    const input = e.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = '';
    if (!archivo) return;
    this.subiendoFactura.set(true);
    this.resultadoFactura.set(null);
    this.documentos.subirUno(archivo, { tipo: 'FACTURA', orderNumber: v.order_number, ocr: true }).subscribe({
      next: (doc) => {
        this.subiendoFactura.set(false);
        this.resultadoFactura.set(doc.ocr_campos?.validaciones ?? (doc.ocr_texto ? [{ nivel: 'ALERTA', mensaje: doc.ocr_texto }] : []));
        // Refrescar la venta en el modal y en la tabla
        this.ventas.obtener(v.order_number).subscribe((nueva) => {
          this.lista.update((l) => l.map((x) => (x.id === nueva.id ? { ...x, ...nueva } : x)));
          this.facturando.set(nueva);
          if (nueva.factura_estado === 'EMITIDA') this.avisos.ok(`Factura ${nueva.factura_serie}-${nueva.factura_numero} registrada.`);
        });
      },
      error: () => this.subiendoFactura.set(false),
    });
  }

  /** Venta cuyo modal de factura está abierto. */
  facturando = signal<Venta | null>(null);
  formFactura = { serie: '', numeroDte: '', autorizacion: '' };
  private iva = { tasa: 0.12, incluido: true, pequeno: true };
  private plantillaConcepto = 'Servicio de intercambio de activo virtual. Ref. orden {orden}';

  /** Concepto de la factura (Configuración → Concepto de la factura), con el número de orden. */
  concepto(v: Venta) {
    return this.plantillaConcepto.replace(/\{orden\}/g, v.order_number);
  }

  /** Factura sobre la ganancia: total, base sin IVA e IVA (según Configuración: TASA_IVA y FACTURA_INCLUYE_IVA). */
  montosFactura = computed(() => {
    const g = this.facturando()?.ganancia_gtq;
    if (g === null || g === undefined) return null;
    const r = (n: number) => Math.round(n * 100) / 100;
    const ganancia = Math.max(Number(g), 0);
    const { tasa, incluido, pequeno } = this.iva;
    if (pequeno) return { total: r(ganancia), base: r(ganancia), iva: 0, tasa, pequeno };
    const total = incluido ? ganancia : ganancia * (1 + tasa);
    const base = incluido ? ganancia / (1 + tasa) : ganancia;
    return { total: r(total), base: r(base), iva: r(total - base), tasa, pequeno };
  });

  abrirFactura(v: Venta, e: Event) {
    e.stopPropagation();
    this.formFactura = { serie: '', numeroDte: '', autorizacion: '' };
    this.resultadoFactura.set(null);
    this.facturando.set(v);
  }

  cerrarFactura() {
    this.facturando.set(null);
  }

  registrarFactura(v: Venta) {
    const m = this.montosFactura();
    if (!this.formFactura.serie.trim() || !this.formFactura.numeroDte.trim()) {
      this.avisos.error('Escribe la serie y el número del DTE que te dio el SAT.');
      return;
    }
    this.facturas
      .registrar(v.order_number, {
        serie: this.formFactura.serie.trim(),
        numeroDte: this.formFactura.numeroDte.trim(),
        autorizacion: this.formFactura.autorizacion.trim() || undefined,
        nitReceptor: this.nitReceptor(v),
        montoTotal: m?.total,
        montoIva: m?.iva,
      })
      .subscribe(() => {
        this.avisos.ok('Factura registrada.');
        this.cerrarFactura();
        this.buscar();
      });
  }

  desde = inicioDeMes();
  hasta = hoy();
  soloSinCliente = false;
  q = '';
  /** Texto de la búsqueda que se está mostrando (vacío = lista normal por fechas). */
  buscando = '';
  lista = signal<Venta[]>([]);

  totales = computed(() => {
    const completadas = this.lista().filter((v) => v.estado === 'Completed' && v.lado === 'SELL');
    return {
      cantidad: completadas.length,
      gtq: completadas.reduce((a, v) => a + Number(v.monto_gtq), 0),
      usdt: completadas.reduce((a, v) => a + Number(v.monto_cripto), 0),
      ganancia: completadas.reduce((a, v) => a + Number(v.ganancia_gtq || 0), 0),
      sinTasa: completadas.filter((v) => v.tasa_compra_manual === null).length,
    };
  });

  ngOnInit() {
    this.buscar();
    this.parametros.listar().subscribe((l) => {
      const val = (k: string) => l.find((x) => x.clave === k)?.valor;
      this.iva = {
        tasa: Number(val('TASA_IVA') ?? 0.12) || 0.12,
        incluido: val('FACTURA_INCLUYE_IVA') !== 'NO',
        pequeno: (val('REGIMEN_FISCAL') ?? 'PEQUENO_CONTRIBUYENTE') === 'PEQUENO_CONTRIBUYENTE',
      };
      this.plantillaConcepto = val('CONCEPTO_FACTURA') || this.plantillaConcepto;
    });
  }

  /** Guarda la tasa de compra de una venta (vacío = quitarla). Solo si cambió. */
  guardarTasa(v: Venta, texto: string) {
    const tasa = texto.trim().replace(/,/g, '');
    const actual = v.tasa_compra_manual === null ? '' : String(Number(v.tasa_compra_manual));
    if (tasa === actual || (tasa && Number(tasa) === Number(actual))) return;
    this.ventas.guardarTasaCompra(v.order_number, tasa).subscribe((nueva) => {
      this.lista.update((l) => l.map((x) => (x.id === nueva.id ? { ...x, ...nueva } : x)));
      this.avisos.ok(tasa ? `Ganancia Q${Number(nueva.ganancia_gtq).toFixed(2)}` : 'Tasa quitada.');
    });
  }

  buscar() {
    this.ventas
      .listar({ desde: this.desde, hasta: this.hasta, sinCliente: this.soloSinCliente ? '1' : '', q: this.q.trim() })
      .subscribe((l) => {
        this.lista.set(l);
        this.buscando = this.q.trim();
      });
  }

  private espera?: ReturnType<typeof setTimeout>;

  /** Busca solo mientras escribes: espera 300 ms después de la última tecla para no buscar en cada letra. */
  alEscribir() {
    clearTimeout(this.espera);
    this.espera = setTimeout(() => this.buscar(), 300);
  }

  limpiarBusqueda() {
    clearTimeout(this.espera);
    this.q = '';
    this.buscar();
  }
}
