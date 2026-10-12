import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { getSeedbed } from '@/services/seedbed.service';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { ROUTES } from '@/routes/routes';

/** Detalle público de un semillero: carga por slug y controla el modal de postulación. */
export function useSeedbedDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [applyOpen, setApplyOpen] = useState(false);

  const {
    data: seedbed,
    isLoading,
    error,
    reload,
  } = useAsyncResource(() => getSeedbed(slug ?? ''), [slug]);

  // Un slug inexistente devuelve al listado en vez de dejar la página en blanco
  useEffect(() => {
    if (!error) return;
    toast.error(error.message);
    navigate(ROUTES.seedbeds, { replace: true });
  }, [error, navigate]);

  const isFull = seedbed !== null && seedbed.capacity !== null && seedbed.members.length >= seedbed.capacity;
  const canApply = seedbed?.status === 'activo' && !isFull;

  return { seedbed, isLoading, applyOpen, setApplyOpen, reload, isFull, canApply };
}
