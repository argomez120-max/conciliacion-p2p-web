import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ClientesService } from '../../services/clientes.service';
import { AvisosService } from '../../core/avisos.service';
import { Cliente, ClienteFormulario } from '../../models/cliente.model';

/** Mismo cálculo que el backend: dígito verificador del DPI. */
function dpiValido(dpi: string) {
  if (!/^\d{13}$/.test(dpi)) return false;
  let total = 0;
  for (let i = 0; i < 8; i++) total += Number(dpi[i]) * (i + 2);
  return total % 11 === Number(dpi[8]);
}

const fecha = (v: string | null) => (v ? v.slice(0, 10) : '');

@Component({
  selector: 'app-cliente-formulario',
  imports: [FormsModule, RouterLink],
  templateUrl: './cliente-formulario.html',
})
export class ClienteFormularioPagina implements OnInit {
  private clientes = inject(ClientesService);
  private avisos = inject(AvisosService);
  private router = inject(Router);

  /** Viene de la URL /clientes/:dpi/editar. Si no viene, es un cliente nuevo. */
  dpi = input<string>();

  f: ClienteFormulario = { tipoDpi: 'GUATEMALTECO', nacionalidad: 'GTM', paisNacimiento: 'GTM', verificadoListas: false };
  guardando = signal(false);

  get esNuevo() {
    return !this.dpi();
  }

  get esPasaporte() {
    return this.f.tipoDpi === 'PASAPORTE';
  }

  /** DPI: 13 dígitos con dígito verificador. Pasaporte: de 5 a 20 letras o números. */
  get dpiCorrecto() {
    if (!this.f.dpi) return true;
    return this.esPasaporte ? /^[A-Za-z0-9]{5,20}$/.test(this.f.dpi) : dpiValido(this.f.dpi);
  }

  ngOnInit() {
    const dpi = this.dpi();
    if (dpi) this.clientes.expediente(dpi).subscribe((c) => this.llenar(c));
  }

  guardar() {
    if (this.esNuevo && (!this.f.dpi || !this.dpiCorrecto)) {
      this.avisos.error(this.esPasaporte ? 'El número de pasaporte no es válido.' : 'El DPI no es válido. Revisa los 13 dígitos.');
      return;
    }
    if (!this.f.nombreCompleto) {
      this.avisos.error('Escribe el nombre completo.');
      return;
    }
    // Campos vacíos van como null para que el backend los guarde vacíos
    const datos: ClienteFormulario = {};
    for (const [k, v] of Object.entries(this.f)) {
      (datos as Record<string, unknown>)[k] = v === '' ? null : v;
    }
    this.guardando.set(true);
    const peticion = this.esNuevo ? this.clientes.crear(datos) : this.clientes.actualizar(this.dpi()!, datos);
    peticion.subscribe({
      next: (c) => {
        this.avisos.ok('Cliente guardado.');
        this.router.navigate(['/clientes', c.dpi]);
      },
      error: () => this.guardando.set(false),
    });
  }

  private llenar(c: Cliente) {
    this.f = {
      nombreCompleto: c.nombre_completo,
      tipoDpi: c.tipo_dpi,
      fechaNacimiento: fecha(c.fecha_nacimiento),
      sexo: c.sexo ?? '',
      nacionalidad: c.nacionalidad ?? '',
      paisNacimiento: c.pais_nacimiento ?? '',
      lugarNacimiento: c.lugar_nacimiento ?? '',
      vecindad: c.vecindad ?? '',
      estadoCivil: c.estado_civil ?? '',
      numeroSerieDpi: c.numero_serie_dpi ?? '',
      fechaEmision: fecha(c.fecha_emision),
      fechaVencimiento: fecha(c.fecha_vencimiento),
      nit: c.nit ?? '',
      telefono: c.telefono ?? '',
      correo: c.correo ?? '',
      direccion: c.direccion ?? '',
      actividadEconomica: c.actividad_economica ?? '',
      lugarTrabajo: c.lugar_trabajo ?? '',
      origenFondos: c.origen_fondos ?? '',
      propositoRelacion: c.proposito_relacion ?? '',
      perfilMensualGtq: c.perfil_mensual_gtq,
      esPep: c.es_pep === null ? null : !!c.es_pep,
      vinculadoPep: c.vinculado_pep === null ? null : !!c.vinculado_pep,
      verificadoListas: !!c.verificado_listas,
      fechaVerificacion: fecha(c.fecha_verificacion),
      observaciones: c.observaciones ?? '',
    };
  }
}
