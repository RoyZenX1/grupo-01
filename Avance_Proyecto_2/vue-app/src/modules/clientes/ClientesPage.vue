
<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { http } from '../../services/http'

interface Cliente {
  id: string
  nombre: string
  identificacion: string
  email: string
  telefono: string
}

interface ClienteWrite {
  nombre: string
  identificacion: string
  email: string
  telefono: string
}

const clientes = ref<Cliente[]>([])
const cargando = ref(false)
const guardando = ref(false)
const error = ref('')
const mensaje = ref('')
const busqueda = ref('')
const filtroTipo = ref('todos')
const clienteEditandoId = ref<string | null>(null)

const formulario = reactive<ClienteWrite>({
  nombre: '',
  identificacion: '',
  email: '',
  telefono: '',
})

const totalClientes = computed(() => clientes.value.length)

const totalPersonas = computed(() =>
  clientes.value.filter(c => c.identificacion.length === 8).length
)

const totalEmpresas = computed(() =>
  clientes.value.filter(c => c.identificacion.length === 11).length
)

const clientesFiltrados = computed(() => {
  const termino = busqueda.value.trim().toLowerCase()

  return clientes.value.filter(cliente => {
    const coincideBusqueda =
      cliente.nombre.toLowerCase().includes(termino) ||
      cliente.identificacion.includes(termino) ||
      cliente.email.toLowerCase().includes(termino) ||
      cliente.telefono.includes(termino)

    const coincideTipo =
      filtroTipo.value === 'todos' ||
      (filtroTipo.value === 'dni' && cliente.identificacion.length === 8) ||
      (filtroTipo.value === 'ruc' && cliente.identificacion.length === 11)

    return coincideBusqueda && coincideTipo
  })
})

function validarFormulario(): string {
  const nombre = formulario.nombre.trim()
  const identificacion = formulario.identificacion.trim()
  const email = formulario.email.trim()
  const telefono = formulario.telefono.trim()

  if (nombre.length < 3 || nombre.length > 100) {
    return 'El nombre debe tener entre 3 y 100 caracteres.'
  }

  if (!/^(?:\d{8}|\d{11})$/.test(identificacion)) {
    return 'Ingresa 8 dígitos (DNI) o 11 dígitos (RUC).'
  }

  if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Ingresa un correo válido de máximo 150 caracteres.'
  }

  if (!/^9\d{8}$/.test(telefono)) {
    return 'Ingresa un celular peruano válido de 9 dígitos.'
  }

  return ''
}

function limpiarFormulario() {
  Object.assign(formulario, {
    nombre: '',
    identificacion: '',
    email: '',
    telefono: '',
  })

  clienteEditandoId.value = null
}

function editarCliente(cliente: Cliente) {
  clienteEditandoId.value = cliente.id

  Object.assign(formulario, {
    nombre: cliente.nombre,
    identificacion: cliente.identificacion,
    email: cliente.email,
    telefono: cliente.telefono,
  })

  mensaje.value = ''
  error.value = ''

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancelarEdicion() {
  limpiarFormulario()
  mensaje.value = 'Edición cancelada.'
  error.value = ''
}

async function cargarClientes() {
  cargando.value = true
  error.value = ''

  try {
    const respuesta = await http.get('/clientes')

    if (!Array.isArray(respuesta)) {
      throw new Error('La respuesta de clientes no es válida.')
    }

    clientes.value = respuesta as Cliente[]
  } catch (err) {
    error.value = err instanceof Error
      ? err.message
      : 'No se pudieron cargar los clientes.'
  } finally {
    cargando.value = false
  }
}

async function guardarCliente() {
  mensaje.value = ''
  error.value = ''

  const errorValidacion = validarFormulario()

  if (errorValidacion) {
    error.value = errorValidacion
    return
  }

  guardando.value = true

  try {
    const datos: ClienteWrite = {
      nombre: formulario.nombre.trim(),
      identificacion: formulario.identificacion.trim(),
      email: formulario.email.trim(),
      telefono: formulario.telefono.trim(),
    }

    if (clienteEditandoId.value !== null) {
      const id = clienteEditandoId.value
      const respuesta = await http.patch(`/clientes/${id}`, datos)
      const actualizado = respuesta as Cliente

      clientes.value = clientes.value.map(cliente =>
        cliente.id === id ? actualizado : cliente
      )

      mensaje.value = 'Cliente actualizado correctamente.'
    } else {
      const respuesta = await http.post('/clientes', datos)
      const nuevoCliente = respuesta as Cliente

      clientes.value.push(nuevoCliente)
      mensaje.value = 'Cliente registrado correctamente.'
    }

    limpiarFormulario()
  } catch (err) {
    error.value = err instanceof Error
      ? err.message
      : 'No se pudo guardar el cliente.'
  } finally {
    guardando.value = false
  }
}

onMounted(() => {
  cargarClientes()
})
</script>

<template>
  <main class="contenedor">
    <header class="encabezado">
      <div>
        <span class="subtitulo">NEXOCARGO / ADMINISTRACIÓN</span>
        <h1>Gestión de Clientes</h1>
        <p>Administra la información de los clientes registrados en el sistema.</p>
      </div>
      <span class="etiqueta-modulo">Módulo Clientes</span>
    </header>

    <section class="indicadores">
      <article class="tarjeta-indicador">
        <div class="icono icono-azul">♙</div>
        <div>
          <span>Total de clientes</span>
          <strong>{{ totalClientes }}</strong>
          <small>Registros en el sistema</small>
        </div>
      </article>

      <article class="tarjeta-indicador">
        <div class="icono icono-verde">♧</div>
        <div>
          <span>Personas naturales</span>
          <strong>{{ totalPersonas }}</strong>
          <small>Identificadas con DNI</small>
        </div>
      </article>

      <article class="tarjeta-indicador">
        <div class="icono icono-naranja">▦</div>
        <div>
          <span>Empresas</span>
          <strong>{{ totalEmpresas }}</strong>
          <small>Identificadas con RUC</small>
        </div>
      </article>
    </section>

    <section class="panel">
      <div class="titulo-panel">
        <div>
          <h2>{{ clienteEditandoId !== null ? 'Editar cliente' : 'Registrar cliente' }}</h2>
          <p>
            {{ clienteEditandoId !== null
              ? 'Modifica los datos del cliente seleccionado.'
              : 'Completa los siguientes campos para agregar un cliente.' }}
          </p>
        </div>
        <span class="etiqueta-formulario">
          {{ clienteEditandoId !== null ? 'Modo edición' : 'Nuevo registro' }}
        </span>
      </div>

      <form @submit.prevent="guardarCliente">
        <div class="campos">
          <label>
            Nombre o razón social
            <input
              v-model="formulario.nombre"
              type="text"
              minlength="3"
              maxlength="100"
              placeholder="Ej. Juan Pérez"
              required
            />
          </label>

          <label>
            DNI o RUC
            <input
              v-model="formulario.identificacion"
              type="text"
              inputmode="numeric"
              maxlength="11"
              placeholder="Ingrese el documento"
              required
            />
          </label>

          <label>
            Correo electrónico
            <input
              v-model="formulario.email"
              type="email"
              maxlength="150"
              placeholder="correo@ejemplo.com"
              required
            />
          </label>

          <label>
            Teléfono
            <input
              v-model="formulario.telefono"
              type="tel"
              inputmode="numeric"
              maxlength="9"
              placeholder="987654321"
              required
            />
          </label>
        </div>

        <div class="acciones-formulario">
          <button class="boton-principal" type="submit" :disabled="guardando">
            {{ guardando
              ? 'Guardando...'
              : clienteEditandoId !== null
                ? 'Guardar cambios'
                : '+ Registrar cliente' }}
          </button>

          <button
            v-if="clienteEditandoId !== null"
            class="boton-secundario"
            type="button"
            @click="cancelarEdicion"
            :disabled="guardando"
          >
            Cancelar
          </button>
        </div>
      </form>

      <p v-if="mensaje" class="mensaje exito">{{ mensaje }}</p>
      <p v-if="error" class="mensaje error">{{ error }}</p>
    </section>

    <section class="panel">
      <div class="titulo-panel titulo-listado">
        <div>
          <h2>Clientes registrados</h2>
          <p>Consulta, busca y modifica la información de tus clientes.</p>
        </div>

        <button
          class="boton-recargar"
          type="button"
          @click="cargarClientes"
          :disabled="cargando"
        >
          ↻ {{ cargando ? 'Cargando...' : 'Recargar datos' }}
        </button>
      </div>

      <div class="filtros">
        <div class="buscador">
          <span>⌕</span>
          <input
            v-model="busqueda"
            type="search"
            placeholder="Buscar por nombre, documento, correo o teléfono..."
          />
        </div>

        <select v-model="filtroTipo" aria-label="Filtrar por tipo de documento">
          <option value="todos">Todos los clientes</option>
          <option value="dni">Personas (DNI)</option>
          <option value="ruc">Empresas (RUC)</option>
        </select>
      </div>

      <div v-if="cargando" class="estado-vacio">
        Cargando clientes...
      </div>

      <div v-else-if="clientesFiltrados.length === 0" class="estado-vacio">
        <strong>No se encontraron clientes</strong>
        <p>Prueba con otro término de búsqueda o cambia el filtro.</p>
      </div>

      <div v-else class="tabla-contenedor">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Documento</th>
              <th>Correo electrónico</th>
              <th>Teléfono</th>
              <th>Acción</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="cliente in clientesFiltrados" :key="cliente.id">
              <td class="id-cliente">#{{ cliente.id }}</td>
              <td class="nombre-cliente">{{ cliente.nombre }}</td>
              <td>
                <span
                  class="tipo-documento"
                  :class="cliente.identificacion.length === 8 ? 'tipo-dni' : 'tipo-ruc'"
                >
                  {{ cliente.identificacion.length === 8 ? 'DNI' : 'RUC' }}
                </span>
                {{ cliente.identificacion }}
              </td>
              <td>{{ cliente.email }}</td>
              <td>{{ cliente.telefono }}</td>
              <td>
                <button
                  class="boton-editar"
                  type="button"
                  @click="editarCliente(cliente)"
                >
                  Editar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pie-tabla">
        <span>Mostrando {{ clientesFiltrados.length }} de {{ totalClientes }} clientes</span>
        <span>Datos consultados desde Express</span>
      </div>
    </section>
  </main>
</template>

<style scoped>
.contenedor {
  max-width: 1200px;
  margin: 32px auto;
  padding: 0 24px 40px;
  color: #263445;
}

.encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 25px;
}

.subtitulo {
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.2px;
}

.encabezado h1 {
  margin: 7px 0;
  font-size: 29px;
  color: #1e293b;
}

.encabezado p,
.titulo-panel p {
  color: #64748b;
  font-size: 14px;
  margin: 0;
}

.etiqueta-modulo,
.etiqueta-formulario {
  background: #eaf1fb;
  color: #24518b;
  padding: 8px 13px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.indicadores {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 22px;
}

.tarjeta-indicador {
  display: flex;
  align-items: center;
  gap: 16px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 7px rgba(15, 23, 42, 0.03);
}

.icono {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  font-size: 25px;
  font-weight: bold;
}

.icono-azul {
  color: #2563eb;
  background: #eff6ff;
}

.icono-verde {
  color: #15803d;
  background: #f0fdf4;
}

.icono-naranja {
  color: #c16a13;
  background: #fff7ed;
}

.tarjeta-indicador div:last-child {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.tarjeta-indicador span {
  font-size: 12px;
  color: #64748b;
}

.tarjeta-indicador strong {
  font-size: 25px;
  color: #1e293b;
}

.tarjeta-indicador small {
  font-size: 11px;
  color: #94a3b8;
}

.panel {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 11px;
  padding: 25px;
  margin-bottom: 22px;
  box-shadow: 0 2px 7px rgba(15, 23, 42, 0.03);
}

.titulo-panel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  margin-bottom: 23px;
}

.titulo-panel h2 {
  color: #1e293b;
  font-size: 18px;
  margin: 0 0 6px;
}

.etiqueta-formulario {
  background: #f1f5f9;
  color: #475569;
}

.campos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 22px;
}

label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
}

input,
select {
  width: 100%;
  min-width: 0;
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  background: white;
  color: #334155;
  font: inherit;
  font-size: 13px;
}

input:focus,
select:focus {
  outline: 2px solid #bfdbfe;
  border-color: #3b82f6;
}

input::placeholder {
  color: #94a3b8;
}

.acciones-formulario {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

button {
  border: none;
  border-radius: 7px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}

button:hover:not(:disabled) {
  transform: translateY(-1px);
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.boton-principal {
  color: white;
  background: #233f60;
}

.boton-principal:hover:not(:disabled) {
  background: #172f4b;
}

.boton-secundario {
  color: #475569;
  background: #e2e8f0;
}

.boton-recargar {
  color: #334155;
  background: #f1f5f9;
  white-space: nowrap;
}

.filtros {
  display: grid;
  grid-template-columns: 1fr 210px;
  gap: 12px;
  margin-bottom: 20px;
}

.buscador {
  position: relative;
}

.buscador span {
  position: absolute;
  left: 13px;
  top: 7px;
  font-size: 23px;
  color: #64748b;
}

.buscador input {
  padding-left: 40px;
}

.tabla-contenedor {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  white-space: nowrap;
}

th {
  padding: 13px 12px;
  text-align: left;
  color: #475569;
  background: #f8fafc;
  font-size: 12px;
  font-weight: 700;
  border-bottom: 1px solid #e2e8f0;
}

td {
  padding: 14px 12px;
  color: #475569;
  border-bottom: 1px solid #edf0f4;
}

tbody tr:hover {
  background: #f8fafc;
}

.id-cliente {
  color: #64748b;
  font-weight: 600;
}

.nombre-cliente {
  color: #1e293b;
  font-weight: 600;
}

.tipo-documento {
  display: inline-block;
  padding: 4px 7px;
  border-radius: 5px;
  margin-right: 5px;
  font-size: 10px;
  font-weight: 700;
}

.tipo-dni {
  background: #eff6ff;
  color: #2563eb;
}

.tipo-ruc {
  background: #f0fdf4;
  color: #15803d;
}

.boton-editar {
  background: #eaf1fb;
  color: #24518b;
  padding: 7px 12px;
}

.boton-editar:hover {
  background: #dbeafe;
}

.estado-vacio {
  text-align: center;
  padding: 35px 15px;
  color: #64748b;
  font-size: 14px;
}

.estado-vacio strong {
  color: #334155;
}

.estado-vacio p {
  font-size: 12px;
}

.pie-tabla {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #94a3b8;
  font-size: 11px;
  margin-top: 17px;
}

.mensaje {
  margin: 16px 0 0;
  padding: 11px 13px;
  border-radius: 7px;
  font-size: 13px;
}

.exito {
  color: #166534;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
}

.error {
  color: #b91c1c;
  background: #fef2f2;
  border: 1px solid #fecaca;
}

@media (max-width: 750px) {
  .contenedor {
    padding: 0 14px 30px;
  }

  .indicadores {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .campos {
    grid-template-columns: 1fr;
  }

  .encabezado {
    align-items: flex-start;
    flex-direction: column;
  }

  .filtros {
    grid-template-columns: 1fr;
  }

  .titulo-listado {
    align-items: flex-start;
    flex-direction: column;
  }

  .pie-tabla {
    flex-direction: column;
  }

  .panel {
    padding: 18px;
  }
}
</style>
