import { z } from 'zod'
import { http } from '../../shared/api/http'
import type { Usuario } from './auth.types'

const usuarioSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1),
  email: z.string().email(),
  rol: z.enum(['Administrador', 'Operador']),
})

export async function iniciarSesion(email: string, password: string): Promise<Usuario> {
  return usuarioSchema.parse(await http.post('/auth/login', { email, password }))
}
