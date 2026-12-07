import { useDeferredValue, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { FormValues, Mode, Workshop } from './contract';
import { MODES, formSchema } from './contract';
import { useWorkshops } from './hooks';
import { usePortal } from './context';

function WorkshopCard({ workshop }: { workshop: Workshop }) {
  return (
    <article className="card h-100 shadow-sm">
      <div className="card-body d-flex flex-column">
        <h2 className="h5 card-title">{workshop.title}</h2>
        <p className="text-secondary">
          Cupos disponibles: <strong>{workshop.seats}</strong>
        </p>
        <div className="mt-auto">
          {workshop.seats > 0 ? (
            <Link className="btn btn-primary" to={`/reservar/${workshop.id}`}>
              Reservar
            </Link>
          ) : (
            <button className="btn btn-secondary" disabled>
              Sin cupos
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function Catalog() {
  const [mode, setMode] = useState<Mode>('normal');
  const [search, setSearch] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const deferredSearch = useDeferredValue(search);
  const query = useWorkshops(mode);

  const filtered = useMemo(
    () => (query.data ?? []).filter(workshop => {
      const coincideConTexto = workshop.title
        .toLocaleLowerCase()
        .includes(deferredSearch.trim().toLocaleLowerCase());

      return coincideConTexto && (!onlyAvailable || workshop.seats > 0);
    }),
    [query.data, deferredSearch, onlyAvailable],
  );

  return (
    <>
      <div className="mb-4">
        <h1 className="h2">Catálogo de talleres</h1>
        <p className="text-secondary">
          Consulta los talleres disponibles y reserva tus cupos.
        </p>
      </div>

      <section className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6">
              <label htmlFor="search" className="form-label">
                Buscar taller
              </label>
              <input
                id="search"
                className="form-control"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Escribe el nombre del taller"
              />

              <div className="form-check mt-2">
                <input
                  id="onlyAvailable"
                  type="checkbox"
                  className="form-check-input"
                  checked={onlyAvailable}
                  onChange={event => setOnlyAvailable(event.target.checked)}
                />
                <label className="form-check-label" htmlFor="onlyAvailable">
                  Solo talleres disponibles
                </label>
              </div>
            </div>

            <div className="col-md-6">
              <label htmlFor="mode" className="form-label">
                Simular respuesta de la API
              </label>
              <select
                id="mode"
                className="form-select"
                value={mode}
                onChange={event => setMode(event.target.value as Mode)}
              >
                {MODES.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {query.isLoading && (
        <p role="status">Cargando talleres...</p>
      )}

      {query.isError && (
        <div className="alert alert-danger" role="alert">
          No se pudieron cargar los talleres: {query.error.message}
        </div>
      )}

      {query.isSuccess && (
        <>
          <p className="text-secondary">
            Resultados encontrados: {filtered.length}
          </p>

          {filtered.length === 0 ? (
            <div className="alert alert-info">
              No hay talleres que coincidan con tu búsqueda.
            </div>
          ) : (
            <div className="row g-3">
              {filtered.map(workshop => (
                <div className="col-md-6 col-lg-4" key={workshop.id}>
                  <WorkshopCard workshop={workshop} />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

function ReservationForm({ workshop }: { workshop: Workshop }) {
  const { reserve, saving } = usePortal();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { seats: 1 },
  });

  async function onSubmit(values: FormValues) {
    setServerError('');

    try {
      await reserve({
        workshopId: workshop.id,
        seats: values.seats,
      });
      navigate('/confirmacion');
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : 'No se pudo realizar la reserva.',
      );
    }
  }

  const maximumSeats = Math.min(workshop.seats, 4);

  return (
    <section className="card form-panel shadow-sm">
      <div className="card-body">
        <h2 className="h4">{workshop.title}</h2>
        <p className="text-secondary">
          Cupos disponibles: {workshop.seats}
        </p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="mb-3">
            <label htmlFor="seats" className="form-label">
              Cantidad de cupos (máximo 4)
            </label>
            <select
              id="seats"
              className="form-select"
              {...register('seats', { valueAsNumber: true })}
            >
              {Array.from({ length: maximumSeats }, (_, index) => index + 1)
                .map(number => (
                  <option key={number} value={number}>{number}</option>
                ))}
            </select>

            {errors.seats && (
              <p className="text-danger small mt-1">
                {errors.seats.message}
              </p>
            )}
          </div>

          {serverError && (
            <div className="alert alert-danger" role="alert">
              {serverError}
            </div>
          )}

          <div className="d-flex gap-2 flex-wrap">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || workshop.seats < 1}
            >
              {saving ? 'Procesando...' : 'Confirmar reserva'}
            </button>

            <Link to="/" className="btn btn-outline-secondary">
              Volver al catálogo
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}

export function Reserve() {
  const { id } = useParams<{ id: string }>();
  const query = useWorkshops();

  if (query.isLoading) {
    return <p role="status">Cargando información del taller...</p>;
  }

  if (query.isError) {
    return (
      <div className="alert alert-danger">
        No se pudo cargar el taller: {query.error.message}
      </div>
    );
  }

  const workshop = query.data?.find(item => item.id === id);

  if (!workshop) {
    return (
      <div className="alert alert-warning">
        <h1 className="h4">Taller no encontrado</h1>
        <Link to="/">Volver al catálogo</Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="h2 mb-4">Reservar taller</h1>
      {workshop.seats < 1 ? (
        <div className="alert alert-warning">
          Este taller ya no tiene cupos disponibles.
          <div className="mt-2">
            <Link to="/">Volver al catálogo</Link>
          </div>
        </div>
      ) : (
        <ReservationForm workshop={workshop} />
      )}
    </>
  );
}

export function Confirmation() {
  const { receipt } = usePortal();
  const query = useWorkshops();
  const workshop = receipt
    ? query.data?.find(item => item.id === receipt.workshopId)
    : undefined;

  return (
    <section>
      <h1 className="h2 mb-4">Confirmación de reserva</h1>

      {receipt ? (
        <div className="card form-panel shadow-sm">
          <div className="card-body">
            <div className="alert alert-success">
              ¡Tu reserva se realizó correctamente!
            </div>

            <h2 className="h5">Detalle del recibo</h2>
            <p><strong>Código:</strong> {receipt.id}</p>
            <p>
              <strong>Taller:</strong> {workshop?.title ?? receipt.workshopId}
            </p>
            <p><strong>Cupos reservados:</strong> {receipt.seats}</p>
            <p><strong>Cupos restantes:</strong> {receipt.remaining}</p>

            <Link to="/" className="btn btn-primary">
              Volver al catálogo
            </Link>
          </div>
        </div>
      ) : (
        <div className="alert alert-info">
          Aún no hay un recibo en esta sesión de navegación.
          <div className="mt-2">
            <Link to="/">Ir al catálogo</Link>
          </div>
        </div>
      )}
    </section>
  );
}