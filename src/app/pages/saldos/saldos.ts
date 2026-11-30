import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SaldosService } from '../../services/saldos.service';
import { AvisosService } from '../../core/avisos.service';
import { Cuenta, SaldoAnotado, SaldoHistorial, SaldosDelDia } from '../../models/saldo.model';
import { hoy, sumarDias } from '../../core/fechas';

/** Saldos de tus bancos y billeteras. Eliges el banco, escribes el monto; la fecha la pone el sistema. */
@Component({
  selector: 'app-saldos',
  imports: [DatePipe, DecimalPipe, FormsModule],
  templateUrl: './saldos.html',
})
export class Saldos implements OnInit {
  private saldosApi = inject(SaldosService);
  private avisos = inject(AvisosService);

  readonly hoy = hoy();
  cuentas = signal<Cuenta[]>([]);

  // Formulario: banco + monto
  cuentaElegida = '';
  monto = '';
  guardando = signal(false);

  // Tabla: lo anotado en el día que estás viendo
  fechaVista = hoy();
  dia = signal<SaldosDelDia | null>(null);

  // Agregar banco nuevo
  agregandoBanco = signal(false);
  bancoNuevo = '';

  subiendo = signal(false);
  historial = signal<SaldoHistorial[]>([]);
  dias = 30;

  ngOnInit() {
    this.saldosApi.cuentas().subscribe((c) => this.cuentas.set(c));
    this.cargarDia();
    this.cargarHistorial();
  }

  guardar() {
    if (!this.cuentaElegida) { this.avisos.error('Elige el banco.'); return; }
    if (!this.monto.trim()) { this.avisos.error('Escribe el monto.'); return; }
    this.guardando.set(true);
    this.saldosApi.anotar(this.cuentaElegida, this.monto).subscribe({
      next: (d) => {
        this.guardando.set(false);
        this.avisos.ok(`${this.cuentaElegida}: guardado.`);
        this.fechaVista = d.fecha;
        this.dia.set(d);
        this.monto = '';
        // Pasa solo al siguiente banco que falta, para anotar rápido
        this.cuentaElegida = d.faltan[0] ?? '';
        this.cargarHistorial();
      },
      error: () => this.guardando.set(false),
    });
  }

  /** Corregir: carga ese banco y su monto en el formulario. */
  editar(a: SaldoAnotado) {
    this.cuentaElegida = a.cuenta;
    this.monto = a.saldo === null ? '' : String(a.saldo);
  }

  borrar(a: SaldoAnotado) {
    if (!confirm(`¿Borrar el saldo de ${a.cuenta} del ${this.fechaVista}?`)) return;
    this.saldosApi.borrar(this.fechaVista, a.cuenta).subscribe((d) => {
      this.dia.set(d);
      this.cargarHistorial();
    });
  }

  agregarBanco() {
    if (!this.bancoNuevo.trim()) return;
    this.saldosApi.crearCuenta(this.bancoNuevo.trim()).subscribe((c) => {
      this.cuentas.set(c);
      this.cuentaElegida = this.bancoNuevo.trim();
      this.avisos.ok(`${this.bancoNuevo.trim()} agregado.`);
      this.bancoNuevo = '';
      this.agregandoBanco.set(false);
      this.cargarDia();
    });
  }

  cargarDia() {
    this.saldosApi.delDia(this.fechaVista).subscribe((d) => {
      this.dia.set(d);
      if (!this.cuentaElegida && this.fechaVista === this.hoy) this.cuentaElegida = d.faltan[0] ?? '';
    });
  }

  subirExcel(evento: Event) {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = '';
    if (!archivo) return;
    this.subiendo.set(true);
    this.saldosApi.subirExcel(archivo).subscribe({
      next: (r) => {
        this.subiendo.set(false);
        if (r.errores.length) this.avisos.error(`${r.errores.length} fila(s) con error en el Excel.`);
        this.avisos.ok(`${r.guardados} saldo(s) guardados${r.fechas.length ? ' del ' + r.fechas.join(', ') : ''}.`);
        if (r.fechas.length === 1) this.fechaVista = r.fechas[0];
        this.cargarDia();
        this.cargarHistorial();
      },
      error: () => this.subiendo.set(false),
    });
  }

  cargarHistorial() {
    this.saldosApi.historial(sumarDias(hoy(), -this.dias), hoy()).subscribe((h) => this.historial.set(h));
  }

  // ------------------------------------------------------------------ gráfica (SVG, sin librerías)
  readonly ancho = 800;
  readonly alto = 220;
  readonly margen = { izq: 70, der: 20, arriba: 15, abajo: 30 };

  /** Día bajo el mouse en la gráfica (null = ninguno). */
  marcado = signal<number | null>(null);

  /** Datos del tooltip: fecha, saldo, cambio contra el día anterior y dónde dibujar la caja. */
  tooltip = computed(() => {
    const g = this.grafica();
    const i = this.marcado();
    if (!g || i === null || !g.puntos[i]) return null;
    const p = g.puntos[i];
    const ancho = 170, alto = 58;
    // La caja va a la derecha del punto; si no cabe, a la izquierda. Arriba del punto si hay espacio.
    const cajaX = p.x + 12 + ancho > this.ancho ? p.x - 12 - ancho : p.x + 12;
    const cajaY = Math.max(p.y - alto - 8, 2);
    return { x: p.x, fecha: p.fecha, valor: p.valor, cambio: i > 0 ? p.valor - g.puntos[i - 1].valor : null, cajaX, cajaY };
  });

  grafica = computed(() => {
    const h = this.historial();
    if (!h.length) return null;
    const max = Math.max(...h.map((x) => x.total_gtq), 1);
    const w = this.ancho - this.margen.izq - this.margen.der;
    const alto = this.alto - this.margen.arriba - this.margen.abajo;
    const x = (i: number) => this.margen.izq + (h.length === 1 ? w / 2 : (i * w) / (h.length - 1));
    const y = (v: number) => this.margen.arriba + alto - (v / max) * alto;
    const base = h.map((p, i) => ({ x: x(i), y: y(p.total_gtq), fecha: p.fecha, valor: p.total_gtq }));
    // Cada punto tiene una zona invisible (de la mitad al punto anterior a la mitad al siguiente) para el tooltip
    const puntos = base.map((p, i) => {
      const ini = i === 0 ? this.margen.izq : (base[i - 1].x + p.x) / 2;
      const fin = i === base.length - 1 ? this.ancho - this.margen.der : (p.x + base[i + 1].x) / 2;
      return { ...p, zonaX: ini, zonaAncho: Math.max(fin - ini, 1) };
    });
    return {
      linea: puntos.map((p) => `${p.x},${p.y}`).join(' '),
      area: `${puntos[0].x},${y(0)} ${puntos.map((p) => `${p.x},${p.y}`).join(' ')} ${puntos.at(-1)!.x},${y(0)}`,
      puntos,
      guias: [0, 0.5, 1].map((t) => ({ y: y(max * t), texto: max * t })),
      etiquetas: puntos.filter((_, i) => i === 0 || i === puntos.length - 1 || i % Math.ceil(puntos.length / 6) === 0),
    };
  });
}
