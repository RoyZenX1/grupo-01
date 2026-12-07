<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  cambiarEstadoCotizacion,
  listarClientes,
  listarCotizaciones,
  registrarCotizacion,
} from './cotizaciones.api'
import type { ClienteOpcion } from './cotizaciones.api'
import { calcularTotales, estadoEfectivo, formatearMoneda, textoFecha } from './cotizacion.calculations'
import { buscarDuplicada } from './cotizacion.duplicados'
import { ESTADOS_COTIZACION } from './cotizacion.types'
import type { Cotizacion, EstadoCotizacion } from './cotizacion.types'
import { buscarTarifa } from './tarifas'
import {
  convertirFormulario,
  FORMULARIO_VACIO,
  hayErrores,
  validarCotizacion,
} from './cotizacion.validacion'
import type { ErroresCotizacion, FormularioTexto } from './cotizacion.validacion'

// ---------- Estado de la pantalla ----------
const cotizaciones = ref<Cotizacion[]>([])
const clientes = ref<ClienteOpcion[]>([])
const cargando = ref(true)
const errorCarga = ref('')

const form = reactive<FormularioTexto>({ ...FORMULARIO_VACIO })
const enviado = ref(false)
const guardando = ref(false)
const exito = ref('')
const errorGuardar = ref('')
const ocupadoId = ref<string | null>(null)
const filtroEstado = ref<'' | EstadoCotizacion>('')

function mensaje(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
}

// ---------- Carga de datos (GET /api/cotizaciones y GET /api/clientes) ----------
async function cargar() {
  cargando.value = true
  errorCarga.value = ''
  try {
    const [listaCotizaciones, listaClientes] = await Promise.all([
      listarCotizaciones(),
      listarClientes(),
    ])
    cotizaciones.value = listaCotizaciones
    clientes.value = listaClientes
  } catch (error) {
    errorCarga.value = mensaje(error)
  } finally {
    cargando.value = false
  }
}

/** Vuelve a leer solo las cotizaciones (sin mostrar "Cargando…"). */
async function refrescar() {
  cotizaciones.value = await listarCotizaciones()
}

onMounted(cargar)

// ---------- Valores derivados: se recalculan solos al escribir ----------
const valores = computed(() => convertirFormulario(form))
const nombreElegido = computed(() => clientes.value.find((c) => c.id === form.clienteId)?.nombre)
// Los errores aparecen después del primer intento de envío.
const errores = computed<ErroresCotizacion>(() => (enviado.value ? validarCotizacion(valores.value) : {}))

// Vista previa: misma tarifa y mismo cálculo que se guardarán.
const tarifa = computed(() => buscarTarifa(valores.value.distancia, valores.value.peso))
const totales = computed(() => {
  const v = valores.value
  const t = tarifa.value
  return t && Number.isFinite(v.cantidad) && Number.isFinite(v.descuentoPorcentaje)
    ? calcularTotales(t.precio, v.cantidad, v.descuentoPorcentaje)
    : undefined
})

// Aviso en vivo: ¿ya existe una cotización vigente con estos mismos datos?
const duplicada = computed(() =>
  buscarDuplicada(valores.value, cotizaciones.value, { nombreCliente: nombreElegido.value }),
)

const filtradas = computed(() =>
  cotizaciones.value.filter((c) => !filtroEstado.value || estadoEfectivo(c) === filtroEstado.value),
)

const resumen = computed(() => {
  const porEstado = (estado: EstadoCotizacion) =>
    cotizaciones.value.filter((c) => estadoEfectivo(c) === estado)
  return {
    total: cotizaciones.value.length,
    pendientes: porEstado('Pendiente').length,
    aprobadas: porEstado('Aprobada').length,
    montoAprobado: porEstado('Aprobada').reduce((suma, c) => suma + c.total, 0),
  }
})

function nombreCliente(c: Cotizacion): string {
  return (
    clientes.value.find((cliente) => cliente.id === c.clienteId)?.nombre ??
    c.clienteNombre ??
    (c.clienteId ? `Cliente ${c.clienteId}` : 'Sin cliente')
  )
}

// ---------- Acciones ----------
/** POST /api/cotizaciones */
async function guardar() {
  enviado.value = true
  exito.value = ''
  errorGuardar.value = ''
  if (hayErrores(validarCotizacion(valores.value)) || duplicada.value) return

  guardando.value = true
  try {
    const creada = await registrarCotizacion(valores.value, nombreElegido.value)
    exito.value = `Cotización ${creada.codigo} registrada.`
    Object.assign(form, FORMULARIO_VACIO)
    enviado.value = false
    await refrescar()
  } catch (error) {
    errorGuardar.value = mensaje(error)
  } finally {
    guardando.value = false
  }
}

/** PATCH /api/cotizaciones/:id */
async function cambiarEstado(c: Cotizacion, estado: EstadoCotizacion) {
  ocupadoId.value = c.id
  exito.value = ''
  errorGuardar.value = ''
  try {
    await cambiarEstadoCotizacion(c.id, estado)
    await refrescar()
    exito.value = `La cotización ${c.codigo} ahora está ${estado}.`
  } catch (error) {
    errorGuardar.value = mensaje(error)
  } finally {
    ocupadoId.value = null
  }
}
</script>

<template>
  <main class="cotizaciones">
    <header class="encabezado">
      <h1>Cotizaciones</h1>
      <p>Cotiza servicios de transporte con la tarifa oficial y cambia su estado.</p>
    </header>

    <p v-if="cargando" role="status">Cargando datos…</p>

    <div v-else-if="errorCarga" class="alerta alerta-error" role="alert">
      No se pudieron cargar los datos: {{ errorCarga }}
      <button type="button" class="boton boton-claro" @click="cargar">Reintentar</button>
    </div>

    <template v-else>
      <section class="resumen" aria-label="Resumen de cotizaciones">
        <article class="indicador"><h2>Total</h2><p>{{ resumen.total }}</p></article>
        <article class="indicador"><h2>Pendientes</h2><p>{{ resumen.pendientes }}</p></article>
        <article class="indicador"><h2>Aprobadas</h2><p>{{ resumen.aprobadas }}</p></article>
        <article class="indicador">
          <h2>Monto aprobado</h2><p>{{ formatearMoneda(resumen.montoAprobado) }}</p>
        </article>
      </section>

      <div v-if="exito" class="alerta alerta-ok" role="status">{{ exito }}</div>
      <div v-if="errorGuardar" class="alerta alerta-error" role="alert">
        No se pudo completar la operación: {{ errorGuardar }}
      </div>

      <div class="rejilla">
        <!-- Formulario de registro -->
        <form class="tarjeta" novalidate @submit.prevent="guardar">
          <h2>Registrar cotización</h2>

          <label for="cot-cliente">Cliente</label>
          <select id="cot-cliente" v-model="form.clienteId">
            <option value="">Selecciona un cliente</option>
            <option v-for="c in clientes" :key="c.id" :value="c.id">
              {{ c.nombre }} ({{ c.identificacion }})
            </option>
          </select>
          <p v-if="errores.clienteId" class="error" role="alert">{{ errores.clienteId }}</p>

          <div class="dos-columnas">
            <div>
              <label for="cot-origen">Origen</label>
              <input id="cot-origen" v-model="form.origen" type="text" />
              <p v-if="errores.origen" class="error" role="alert">{{ errores.origen }}</p>
            </div>
            <div>
              <label for="cot-destino">Destino</label>
              <input id="cot-destino" v-model="form.destino" type="text" />
              <p v-if="errores.destino" class="error" role="alert">{{ errores.destino }}</p>
            </div>
            <div>
              <label for="cot-distancia">Distancia (km)</label>
              <input id="cot-distancia" v-model="form.distancia" type="number" step="any" />
              <p v-if="errores.distancia" class="error" role="alert">{{ errores.distancia }}</p>
            </div>
            <div>
              <label for="cot-peso">Peso (t)</label>
              <input id="cot-peso" v-model="form.peso" type="number" step="any" />
              <p v-if="errores.peso" class="error" role="alert">{{ errores.peso }}</p>
            </div>
            <div>
              <label for="cot-cantidad">Cantidad de servicios</label>
              <input id="cot-cantidad" v-model="form.cantidad" type="number" />
              <p v-if="errores.cantidad" class="error" role="alert">{{ errores.cantidad }}</p>
            </div>
            <div>
              <label for="cot-descuento">Descuento (%)</label>
              <input id="cot-descuento" v-model="form.descuentoPorcentaje" type="number" step="any" />
              <p v-if="errores.descuentoPorcentaje" class="error" role="alert">
                {{ errores.descuentoPorcentaje }}
              </p>
            </div>
          </div>

          <!-- Vista previa del cálculo (se actualiza mientras escribes) -->
          <div class="vista-previa" aria-live="polite">
            <dl v-if="tarifa && totales">
              <dt>Tarifa por servicio</dt><dd>{{ formatearMoneda(tarifa.precio) }}</dd>
              <dt>Subtotal</dt><dd>{{ formatearMoneda(totales.subtotal) }}</dd>
              <dt>Descuento</dt><dd>− {{ formatearMoneda(totales.descuento) }}</dd>
              <dt>IGV (18 %)</dt><dd>{{ formatearMoneda(totales.igv) }}</dd>
              <dt>Total</dt><dd><strong>{{ formatearMoneda(totales.total) }}</strong></dd>
            </dl>
            <p v-else class="texto-suave">
              Indica distancia (hasta 200 km) y peso (hasta 10 t) para calcular la tarifa.
            </p>
          </div>

          <div v-if="duplicada" class="alerta alerta-aviso" role="alert">
            Ya existe la cotización <strong>{{ duplicada.codigo }}</strong>
            ({{ estadoEfectivo(duplicada) }}) con estos mismos datos. Revísala en la lista o cambia
            algún dato para registrar otra.
          </div>

          <button class="boton boton-principal" type="submit" :disabled="guardando || Boolean(duplicada)">
            {{ guardando ? 'Guardando…' : 'Registrar cotización' }}
          </button>
        </form>

        <!-- Lista -->
        <section class="tarjeta">
          <h2>Cotizaciones registradas</h2>
          <label for="filtro-estado">Filtrar por estado</label>
          <select id="filtro-estado" v-model="filtroEstado">
            <option value="">Todos</option>
            <option v-for="estado in ESTADOS_COTIZACION" :key="estado" :value="estado">{{ estado }}</option>
          </select>
          <p class="texto-suave" aria-live="polite">
            Mostrando {{ filtradas.length }} de {{ cotizaciones.length }} cotizaciones
          </p>

          <p v-if="filtradas.length === 0" class="texto-suave">
            {{ cotizaciones.length === 0 ? 'Aún no hay cotizaciones registradas.' : 'Ninguna cotización coincide con el filtro.' }}
          </p>
          <div v-else class="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>Código</th><th>Cliente</th><th>Ruta</th><th>Emisión</th>
                  <th class="derecha">Total</th><th>Estado</th><th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in filtradas" :key="c.id">
                  <th scope="row">{{ c.codigo }}</th>
                  <td>{{ nombreCliente(c) }}</td>
                  <td>{{ c.origen }} → {{ c.destino }}</td>
                  <td>{{ textoFecha(c.fechaEmision) }}</td>
                  <td class="derecha">{{ formatearMoneda(c.total) }}</td>
                  <td><span class="estado" :data-estado="estadoEfectivo(c)">{{ estadoEfectivo(c) }}</span></td>
                  <td>
                    <template v-if="estadoEfectivo(c) === 'Pendiente'">
                      <button class="boton boton-ok" type="button" :disabled="ocupadoId === c.id" @click="cambiarEstado(c, 'Aprobada')">Aprobar</button>
                      <button class="boton boton-peligro" type="button" :disabled="ocupadoId === c.id" @click="cambiarEstado(c, 'Rechazada')">Rechazar</button>
                    </template>
                    <span v-else class="texto-suave">—</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </template>
  </main>
</template>

<style scoped>
.cotizaciones { max-width: 1200px; margin: 0 auto; padding: 24px; color: #1f2933; }
.encabezado h1 { margin: 0; color: #233342; }
.encabezado p { margin: 4px 0 20px; color: #5b6775; }
.resumen { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; margin-bottom: 18px; }
.indicador { padding: 14px 16px; border: 1px solid #dde3ea; border-radius: 10px; background: #fff; }
.indicador h2 { margin: 0 0 4px; font-size: 0.78rem; text-transform: uppercase; color: #5b6775; }
.indicador p { margin: 0; font-size: 1.5rem; font-weight: 700; color: #233342; }
.rejilla { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); gap: 18px; align-items: start; }
.tarjeta { padding: 18px; border: 1px solid #dde3ea; border-radius: 10px; background: #fff; }
.tarjeta h2 { margin: 0 0 12px; font-size: 1.1rem; color: #233342; }
label { display: block; margin: 10px 0 4px; font-weight: 600; font-size: 0.9rem; }
input, select { width: 100%; padding: 7px 9px; border: 1px solid #c3ccd6; border-radius: 6px; font: inherit; box-sizing: border-box; }
.dos-columnas { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }
.error { margin: 4px 0 0; color: #b42318; font-size: 0.85rem; }
.texto-suave { color: #5b6775; font-size: 0.9rem; }
.vista-previa { margin: 14px 0; padding: 10px 14px; border-radius: 8px; background: #eef1f5; }
.vista-previa dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; margin: 0; }
.vista-previa dt { color: #5b6775; font-weight: 600; }
.vista-previa dd { margin: 0; }
.alerta { margin: 12px 0; padding: 10px 14px; border-radius: 8px; }
.alerta-error { background: #fdecea; color: #7a1c14; }
.alerta-ok { background: #e6f6ec; color: #166534; }
.alerta-aviso { background: #fff4d6; color: #7a5a00; }
.boton { padding: 6px 12px; border: 1px solid transparent; border-radius: 6px; font: inherit; cursor: pointer; margin-right: 6px; }
.boton:disabled { opacity: 0.55; cursor: not-allowed; }
.boton-principal { margin-top: 6px; background: #233342; color: #fff; }
.boton-claro { background: #fff; border-color: #c3ccd6; }
.boton-ok { background: #1a8f5a; color: #fff; }
.boton-peligro { background: #fff; color: #b42318; border-color: #e3a29b; }
.tabla-contenedor { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
th, td { padding: 8px 10px; border-bottom: 1px solid #e5e9f0; text-align: left; vertical-align: middle; }
thead th { color: #5b6775; font-size: 0.8rem; text-transform: uppercase; }
tbody th { color: #233342; }
.derecha { text-align: right; }
.estado { display: inline-block; padding: 2px 10px; border-radius: 14px; font-size: 0.78rem; font-weight: 600; background: #eef1f5; color: #475569; }
.estado[data-estado='Pendiente'] { background: #fff4d6; color: #946c00; }
.estado[data-estado='Aprobada'] { background: #dcfce7; color: #166534; }
.estado[data-estado='Rechazada'] { background: #fdecea; color: #b42318; }
.estado[data-estado='Vencida'] { background: #e2e8f0; color: #475569; }
@media (max-width: 900px) { .rejilla { grid-template-columns: 1fr; } }
</style>
