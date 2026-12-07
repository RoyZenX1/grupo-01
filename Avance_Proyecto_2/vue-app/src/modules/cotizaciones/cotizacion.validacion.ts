/** Datos que escribe el usuario (todo como texto, tal como llegan de los inputs). */
export interface FormularioTexto {
  clienteId: string
  origen: string
  destino: string
  distancia: string
  peso: string
  cantidad: string
  descuentoPorcentaje: string
}

/** Los mismos datos ya convertidos a número. */
export interface FormularioCotizacion {
  clienteId: string
  origen: string
  destino: string
  distancia: number
  peso: number
  cantidad: number
  descuentoPorcentaje: number
}

export type ErroresCotizacion = Partial<Record<keyof FormularioCotizacion, string>>

export const FORMULARIO_VACIO: FormularioTexto = {
  clienteId: '',
  origen: '',
  destino: '',
  distancia: '',
  peso: '',
  cantidad: '1',
  descuentoPorcentaje: '0',
}

// Vue convierte a número lo escrito en <input type="number">, por eso se pasa por String().
function aNumero(valor: string | number): number {
  const texto = String(valor).trim()
  return texto === '' ? Number.NaN : Number(texto)
}

/** Un campo vacío o con letras queda como NaN (así se detecta como inválido). */
export function convertirFormulario(f: FormularioTexto): FormularioCotizacion {
  return {
    clienteId: f.clienteId,
    origen: f.origen,
    destino: f.destino,
    distancia: aNumero(f.distancia),
    peso: aNumero(f.peso),
    cantidad: aNumero(f.cantidad),
    descuentoPorcentaje: aNumero(f.descuentoPorcentaje),
  }
}

/** Mismas reglas que Express (api/src/routes/cotizaciones.routes.mjs) y que el formulario de React. */
export function validarCotizacion(v: FormularioCotizacion): ErroresCotizacion {
  const errores: ErroresCotizacion = {}

  if (!v.clienteId) errores.clienteId = 'Selecciona un cliente.'
  if (v.origen.trim().length < 3) errores.origen = 'El origen debe tener al menos 3 caracteres.'
  if (v.destino.trim().length < 3) errores.destino = 'El destino debe tener al menos 3 caracteres.'

  if (!Number.isFinite(v.distancia)) errores.distancia = 'Ingresa la distancia en km.'
  else if (v.distancia <= 0) errores.distancia = 'La distancia debe ser mayor que 0.'
  else if (v.distancia > 200) errores.distancia = 'La tarifa solo cubre hasta 200 km.'

  if (!Number.isFinite(v.peso)) errores.peso = 'Ingresa el peso en toneladas.'
  else if (v.peso <= 0) errores.peso = 'El peso debe ser mayor que 0.'
  else if (v.peso > 10) errores.peso = 'La tarifa solo cubre hasta 10 t.'

  if (!Number.isFinite(v.cantidad)) errores.cantidad = 'Ingresa la cantidad de servicios.'
  else if (!Number.isInteger(v.cantidad)) errores.cantidad = 'La cantidad debe ser un número entero.'
  else if (v.cantidad < 1) errores.cantidad = 'La cantidad mínima es 1.'
  else if (v.cantidad > 100) errores.cantidad = 'La cantidad máxima es 100.'

  if (!Number.isFinite(v.descuentoPorcentaje)) errores.descuentoPorcentaje = 'Ingresa el descuento (0 si no aplica).'
  else if (v.descuentoPorcentaje < 0) errores.descuentoPorcentaje = 'El descuento no puede ser negativo.'
  else if (v.descuentoPorcentaje > 50) errores.descuentoPorcentaje = 'El descuento máximo es 50 %.'

  return errores
}

export function hayErrores(errores: ErroresCotizacion): boolean {
  return Object.keys(errores).length > 0
}
