import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DatePipe, KeyValuePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DocumentosService } from '../../services/documentos.service';
import { AvisosService } from '../../core/avisos.service';
import { Documento } from '../../models/documento.model';

@Component({
  selector: 'app-documento-detalle',
  imports: [DatePipe, KeyValuePipe, FormsModule, RouterLink],
  templateUrl: './documento-detalle.html',
})
export class DocumentoDetalle implements OnInit {
  private documentos = inject(DocumentosService);
  private avisos = inject(AvisosService);

  /** Viene de la URL /documentos/:id */
  id = input.required<string>();

  doc = signal<Documento | null>(null);
  leyendo = signal(false);
  observacion = '';

  ngOnInit() {
    this.cargar();
  }

  get urlImagen() {
    return this.documentos.urlArchivo(Number(this.id()));
  }

  cargar() {
    this.documentos.obtener(Number(this.id())).subscribe((d) => this.doc.set(d));
  }

  leer() {
    this.leyendo.set(true);
    this.documentos.leerConOcr(Number(this.id())).subscribe({
      next: (d) => {
        this.doc.set(d);
        this.leyendo.set(false);
        if (d.ocr_estado === 'ERROR') this.avisos.error('El OCR falló: ' + d.ocr_texto);
        else this.avisos.ok('Documento leído.');
      },
      error: () => this.leyendo.set(false),
    });
  }

  marcarRevisado() {
    this.documentos.marcarRevisado(Number(this.id()), this.observacion).subscribe((d) => {
      this.doc.set(d);
      this.avisos.ok('Marcado como revisado.');
    });
  }

  /** Muestra los valores leídos de forma legible. */
  texto(v: unknown) {
    if (v === null || v === undefined || v === '') return '—';
    if (typeof v === 'boolean') return v ? 'Sí' : 'No';
    return String(v);
  }
}
