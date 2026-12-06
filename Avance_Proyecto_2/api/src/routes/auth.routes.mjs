import { Router } from 'express';
import { HttpError } from '../errors.mjs';
import { stringField, validatePayload } from './resource.mjs';

const usuariosDemo = [
  {
    id: 'U001',
    nombre: 'Ana Torres',
    email: 'admin@nexocargo.pe',
    password: 'demo1234',
    rol: 'Administrador',
  },
  {
    id: 'U002',
    nombre: 'Luis Vega',
    email: 'operador@nexocargo.pe',
    password: 'demo1234',
    rol: 'Operador',
  },
];

const credencialesFields = {
  email: stringField('email', { max: 150 }),
  password: stringField('password', { max: 200 }),
};

export function createAuthRoutes() {
  const router = Router();

  router.post('/login', (req, res) => {
    const { email, password } = validatePayload(req.body, {
      required: ['email', 'password'],
      fields: credencialesFields,
    });
    const usuario = usuariosDemo.find(
      (candidato) =>
        candidato.email.toLowerCase() === email.toLowerCase() &&
        candidato.password === password,
    );

    if (!usuario) {
      throw new HttpError(401, 'Correo o contraseña incorrectos.');
    }

    const { password: _password, ...sesion } = usuario;
    res.json(sesion);
  });

  return router;
}
