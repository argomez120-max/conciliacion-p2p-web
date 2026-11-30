import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AvisosService } from './avisos.service';

/** Cualquier error del backend se muestra como aviso con el mensaje que manda la API. */
export const erroresInterceptor: HttpInterceptorFn = (req, next) => {
  const avisos = inject(AvisosService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 0) avisos.error('No hay conexión con el servidor. ¿Está encendido p2p-api (npm start)?');
      else avisos.error(err.error?.error || `Error ${err.status}`);
      return throwError(() => err);
    }),
  );
};
