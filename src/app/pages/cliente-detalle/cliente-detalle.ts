import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe, PercentPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClientesService } from '../../services/clientes.service';
import { AvisosService } from '../../core/avisos.service';
import { Expediente } from '../../models/cliente.model';
import { Copiar } from '../../shared/copiar';

@Component({
  selector: 'app-cliente-detalle',
  imports: [DatePipe, DecimalPipe, PercentPipe, FormsModule, RouterLink, Copiar],
  templateUrl: './cliente-detalle.html',
})
export class ClienteDetalle implements OnInit {
  private clientes = inject(ClientesService);
  private avisos = inject(AvisosService);

  /** Viene de la URL /clientes/:dpi */
  dpi = input.required<string>();

  exp = signal<Expediente | null>(null);
  nuevaCuenta = { banco: '', numero: '', tipo: '' };

  ngOnInit() {
    this.clientes.expediente(this.dpi()).subscribe((e) => this.exp.set(e));
  }

  agregarCuenta() {
    if (!this.nuevaCuenta.banco || !this.nuevaCuenta.numero) {
      this.avisos.error('Escribe banco y número de cuenta.');
      return;
    }
    this.clientes
      .agregarCuenta(this.dpi(), { ...this.nuevaCuenta, tipo: this.nuevaCuenta.tipo || undefined, titular: this.exp()?.nombre_completo })
      .subscribe((e) => {
        this.exp.set(e);
        this.nuevaCuenta = { banco: '', numero: '', tipo: '' };
        this.avisos.ok('Cuenta agregada.');
      });
  }

  claseRiesgo(r: string | null) {
    return r === 'ALTO' ? 'badge-alerta' : r === 'MEDIO' ? 'badge-aviso' : 'badge-ok';
  }

  claseEstadoDpi(e: string) {
    return e === 'VENCIDO' ? 'badge-alerta' : e === 'POR VENCER' || e === 'SIN DATO' ? 'badge-aviso' : 'badge-ok';
  }

  siNo(v: number | null) {
    return v === null ? '—' : v ? 'Sí' : 'No';
  }
}
