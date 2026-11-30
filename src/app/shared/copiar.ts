import { Component, input, signal } from '@angular/core';

/**
 * Botoncito para copiar un texto (ej. número de orden) al portapapeles.
 * Uso: <app-copiar [texto]="v.order_number" />
 * No abre la fila donde está (detiene el clic).
 */
@Component({
  selector: 'app-copiar',
  template: `
    <button type="button" class="inline-flex align-middle ml-1 p-0.5 rounded text-slate-400 hover:text-emerald-700 hover:bg-slate-100"
            [title]="copiado() ? '¡Copiado!' : 'Copiar'" (click)="copiar($event)">
      @if (copiado()) {
        <svg class="h-3.5 w-3.5 text-emerald-600" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clip-rule="evenodd"/></svg>
      } @else {
        <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/></svg>
      }
    </button>`,
})
export class Copiar {
  texto = input.required<string | number | null | undefined>();
  copiado = signal(false);

  async copiar(e: Event) {
    e.stopPropagation();
    e.preventDefault();
    const valor = String(this.texto() ?? '');
    if (!valor) return;
    try {
      await navigator.clipboard.writeText(valor);
    } catch {
      // Respaldo para navegadores sin permiso de portapapeles
      const t = document.createElement('textarea');
      t.value = valor;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    this.copiado.set(true);
    setTimeout(() => this.copiado.set(false), 1500);
  }
}
