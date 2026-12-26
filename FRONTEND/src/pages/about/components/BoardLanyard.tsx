import React, { lazy, Suspense, useEffect, useState } from 'react';
import { BRAND } from '@/config/brand';
import { drawCredential, drawCredentialBack } from '@/helpers/credentialImage';
import { useInView } from '@/hooks/useInView';
import type { BoardMember } from '@/types/ceis.types';

// three pesa más que el resto de la página: solo se descarga al acercarse a la sección
const Lanyard = lazy(() => import('@/components/reactbits/Lanyard/Lanyard'));

interface CardImages {
  memberId: string;
  front: string;
  back: string;
}

let supportsWebGL: boolean | undefined;
/** Solo con aceleración gráfica: emulada por software, la escena congela la página varios segundos. */
function hasFastWebGL(): boolean {
  if (supportsWebGL === undefined) {
    const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    const info = context?.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(context?.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER) ?? '');
    supportsWebGL = Boolean(context) && !/swiftshader|llvmpipe|software|basic render/i.test(gpu);
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return supportsWebGL;
}

/** Carné del integrante colgado de una cinta que se puede arrastrar y voltear. Sin aceleración gráfica queda como imagen. */
export const BoardLanyard: React.FC<{ member: BoardMember; period: string }> = ({ member, period }) => {
  const { ref, inView } = useInView<HTMLDivElement>();
  const [images, setImages] = useState<CardImages | null>(null);

  useEffect(() => {
    if (!inView) return;
    let cancelled = false;
    const credential = {
      name: member.name,
      title: member.role,
      photo: member.avatar,
      idLabel: 'Semestre',
      idValue: `${member.semester}°`,
      period,
    };
    Promise.all([drawCredential(credential, { rounded: false }), drawCredentialBack()])
      .then(([front, back]) => {
        if (!cancelled && front && back) {
          setImages({ memberId: member.id, front: front.toDataURL('image/jpeg', 0.92), back: back.toDataURL('image/jpeg', 0.92) });
        }
      })
      .catch(() => {
        /* la ficha del integrante ya muestra sus datos */
      });
    return () => {
      cancelled = true;
    };
  }, [inView, member, period]);

  return (
    <>
    <div ref={ref} className="relative h-[460px] lg:h-[560px] rounded-2xl border border-border bg-surface-2/60 shadow-inner">
      {images &&
        (hasFastWebGL() ? (
          <Suspense fallback={null}>
            <div role="img" aria-label={`Carné de ${member.name}, ${member.role}`} className="h-full">
              <Lanyard
                frontImage={images.front}
                backImage={images.back}
                cardColor={BRAND.dark}
                strapColor={BRAND.primary}
                size={0.56}
                strapLength={0.42}
                breeze={0.2}
                // La entrada cae de lado y se cortaría con el borde de la columna
                intro={false}
              />
            </div>
          </Suspense>
        ) : (
          <img src={images.front} alt={`Carné de ${member.name}, ${member.role}`} className="mx-auto h-full max-h-[450px] rounded-3xl object-contain" />
        ))}
    </div>
    {images && hasFastWebGL() && (
      <p className="mt-2 text-center text-sm text-fg-muted">Arrastra el carné para moverlo o tócalo para ver el reverso.</p>
    )}
    </>
  );
};

export default BoardLanyard;
