import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DocumentosService } from '../../services/documentos.service';
import { AvisosService } from '../../core/avisos.service';
import { DocumentoResumen, ResultadoLoteDocumentos } from '../../models/documento.model';
import { Copiar } from '../../shared/copiar';

/** Interpreta el nombre igual que el backend, para avisar ANTES de subir si un nombre está mal. */
function revisarNombre(nombre: string): { ok: boolean; tipo: string } {
  const base = nombre.replace(/\.[^.]+$/, '');
  const m = base.match(/^([A-Za-z0-9]+)_([A-Za-z0-9]{5,20})(?:_(DPI_F|DPI_R|DPI|DPI2|REVERSO|DPI_REVERSO|F|R|D|FACTURA))?$/i);
  if (!m) return { ok: false, tipo: 'Nombre no válido' };
  const s = (m[3] || '').toUpperCase();
  if (s === 'F' || s === 'DPI_F' || s === 'DPI') return { ok: true, tipo: 'DPI frente' };
  if (s === 'FACTURA') return { ok: true, tipo: 'Factura' };
  if (s && s !== 'D') return { ok: true, tipo: 'DPI reverso' };
  return { ok: true, tipo: 'Comprobante' };
}

@Component({
  selector: 'app-documentos',
  imports: [DatePipe, FormsModule, RouterLink, Copiar],
  templateUrl: './documentos.html',
})
export class Documentos implements OnInit {
  private documentos = inject(DocumentosService);
  private avisos = inject(AvisosService);

  archivos = signal<{ archivo: File; ok: boolean; tipo: string }[]>([]);
  leerConOcr = true;
  subiendo = signal(false);
  resultado = signal<ResultadoLoteDocumentos | null>(null);
  lista = signal<DocumentoResumen[]>([]);
  filtroOrden = '';

  readonly ejemplos = [
    { nombre: '22952557221590269952_3052388840203_F.jpg', que: 'DPI frente' },
    { nombre: '22952557221590269952_3052388840203_R.jpg', que: 'DPI reverso' },
    { nombre: '22952557221590269952_3052388840203_D.jpg', que: 'Comprobante de depósito' },
  ];

  ngOnInit() {
    this.cargarLista();
  }

  elegir(evento: Event) {
    const input = evento.target as HTMLInputElement;
    this.agregar(Array.from(input.files || []));
    input.value = '';
  }

  soltar(evento: DragEvent) {
    evento.preventDefault();
    this.agregar(Array.from(evento.dataTransfer?.files || []));
  }

  quitar(i: number) {
    this.archivos.update((l) => l.filter((_, j) => j !== i));
  }

  get validos() {
    return this.archivos().filter((a) => a.ok);
  }

  subir() {
    const lista = this.validos.map((a) => a.archivo);
    if (!lista.length) return;
    this.subiendo.set(true);
    this.documentos.subirVarios(lista, this.leerConOcr).subscribe({
      next: (r) => {
        this.resultado.set(r);
        this.archivos.set([]);
        this.subiendo.set(false);
        if (r.conError) this.avisos.error(`${r.conError} archivo(s) no se pudieron subir.`);
        else this.avisos.ok(`${r.correctos} archivo(s) subidos.`);
        this.cargarLista();
      },
      error: () => this.subiendo.set(false),
    });
  }

  alertas(r: ResultadoLoteDocumentos['resultados'][number]) {
    return r.documento?.ocr_campos?.validaciones?.filter((v) => v.nivel === 'ALERTA') ?? [];
  }

  cargarLista() {
    this.documentos.listar({ orderNumber: this.filtroOrden.trim() }).subscribe((l) => this.lista.set(l));
  }

  private agregar(nuevos: File[]) {
    const permitidos = /\.(jpe?g|png|webp|pdf)$/i;
    const filas = nuevos
      .filter((f) => permitidos.test(f.name))
      .map((f) => ({ archivo: f, ...revisarNombre(f.name) }));
    if (filas.length < nuevos.length) this.avisos.error('Se ignoraron archivos que no son imagen o PDF.');
    this.archivos.update((l) => [...l, ...filas].slice(0, 50));
  }
}
