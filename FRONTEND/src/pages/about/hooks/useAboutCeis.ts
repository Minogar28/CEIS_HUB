import { useEffect } from 'react';
import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getCurrentBoard } from '@/services/ceis.service';
import { listPublicDocuments } from '@/services/document.service';

/** Junta Directiva del periodo vigente y documentos públicos de la página Sobre el CEIS. */
export function useAboutCeis() {
  const { data, isLoading: isLoadingBoard, error } = useAsyncResource(getCurrentBoard, []);

  // Si falla no se avisa: la sección de documentos simplemente no aparece
  const { data: documents } = useAsyncResource(listPublicDocuments, []);

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  return {
    period: data?.period ?? null,
    boardMembers: data?.members ?? [],
    representatives: data?.representatives ?? [],
    isLoadingBoard,
    documents: documents ?? [],
  };
}
