import { http } from '../../services/http'
import { buscarTarifa } from './tarifas'
import { calcularTotales, DIAS_VALIDEZ, hoyISO, sumarDias } from './cotizacion.calculations'
import { verificarSinDuplicado } from './cotizacion.duplicados'
import { exigirCotizacion, normalizarListaCotizaciones } from './cotizacion.normalizar'
import type { FormularioCotizacion } from './cotizacion.validacion'
import type { Cotizacion, CotizacionWrite, EstadoCotizacion } from './cotizacion.types'

/** Solo lo necesario para el desplegable de clientes (los clientes los administra el integrante 1). */
export interface ClienteOpcion {
  id: string
  nombre: string
  identificacion: string
}

export async function listarClientes(): Promise<ClienteOpcion[]> {
  const datos = await http.get('/clientes')
  if (!Array.isArray(datos)) throw new Error('La respuesta de clientes no es válida.')
  return datos.map((c) => ({
    id: String(c.id),
    nombre: String(c.nombre ?? ''),
    identificacion: String(c.identificacion ?? ''),
  }))
}

/** GET /api/cotizaciones */
export async function listarCotizaciones(): Promise<Cotizacion[]> {
  return normalizarListaCotizaciones(await http.get('/cotizaciones'))
}

export function siguienteCodigoCotizacion(cotizaciones: Cotizacion[]): string {
  const numeros = cotizaciones
    .map(({ codigo }) => /^C(\d+)$/.exec(codigo))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => Number(m[1]))
  const siguiente = numeros.length > 0 ? Math.max(...numeros) + 1 : 1
  return `C${String(siguiente).padStart(3, '0')}`
}

/**
 * Express exige los 17 campos y no calcula nada: la tarifa, los totales y las
 * fechas se calculan aquí con las mismas reglas que usa React.
 */
export function construirCotizacion(
  values: FormularioCotizacion,
  fechaEmision: string = hoyISO(),
): CotizacionWrite {
  const tarifa = buscarTarifa(values.distancia, values.peso)
  if (!tarifa) {
    throw new Error('La distancia o el peso están fuera de la tabla de tarifas (200 km / 10 t).')
  }
  const totales = calcularTotales(tarifa.precio, values.cantidad, values.descuentoPorcentaje)
  const origen = values.origen.trim()
  const destino = values.destino.trim()

  return {
    clienteId: values.clienteId,
    servicio: `Transporte ${origen} - ${destino}`,
    origen,
    destino,
    distancia: values.distancia,
    peso: values.peso,
    precioUnitario: tarifa.precio,
    cantidad: values.cantidad,
    descuentoPorcentaje: values.descuentoPorcentaje,
    subtotal: totales.subtotal,
    baseImponible: totales.baseImponible,
    igv: totales.igv,
    total: totales.total,
    fechaEmision,
    fechaVencimiento: sumarDias(fechaEmision, DIAS_VALIDEZ),
    estado: 'Pendiente',
  }
}

/**
 * POST /api/cotizaciones. Antes de enviar vuelve a leer la lista para no
 * registrar una cotización igual a una vigente y para calcular el siguiente código.
 */
export async function registrarCotizacion(
  values: FormularioCotizacion,
  nombreCliente?: string,
): Promise<Cotizacion> {
  const vigentes = await listarCotizaciones()
  verificarSinDuplicado(values, vigentes, { nombreCliente })

  const datos = { codigo: siguienteCodigoCotizacion(vigentes), ...construirCotizacion(values) }
  return exigirCotizacion(await http.post('/cotizaciones', datos))
}

/** PATCH /api/cotizaciones/:id con solo el estado. */
export async function cambiarEstadoCotizacion(
  id: string,
  estado: EstadoCotizacion,
): Promise<Cotizacion> {
  return exigirCotizacion(await http.patch(`/cotizaciones/${encodeURIComponent(id)}`, { estado }))
}
