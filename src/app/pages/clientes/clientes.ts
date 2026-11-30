import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClientesService } from '../../services/clientes.service';
import { ClienteResumen } from '../../models/cliente.model';

@Component({
  selector: 'app-clientes',
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './clientes.html',
})
export class Clientes implements OnInit {
  private clientes = inject(ClientesService);

  texto = '';
  lista = signal<ClienteResumen[]>([]);

  ngOnInit() {
    this.buscar();
  }

  buscar() {
    this.clientes.buscar(this.texto.trim()).subscribe((l) => this.lista.set(l));
  }

  claseRiesgo(r: string | null) {
    return r === 'ALTO' ? 'badge-alerta' : r === 'MEDIO' ? 'badge-aviso' : r === 'BAJO' ? 'badge-ok' : 'badge-neutro';
  }
}
