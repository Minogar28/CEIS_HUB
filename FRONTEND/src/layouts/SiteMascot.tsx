import { BUILTIN_MASCOTS, NO_MASCOT, isBuiltinMascot } from '@/config/mascots';
import { mediaUrl } from '@/helpers/media';
import { cn } from '@/helpers/utils';
import { useSiteMascot } from '@/hooks/useSiteMascot';

const PLACEMENT = {
  /**
   * Sale de detrás del logo: va en un contenedor `relative` que lo envuelva. Solo en los anchos
   * donde cabe entre el logo y lo que sigue.
   */
  header: 'absolute bottom-0 left-full h-20 items-end hidden sm:flex lg:hidden xl:flex',
  /** Celulares, al final del pie y centrada; los bordes se difuminan para que entre y salga sin corte. */
  footer:
    'mx-auto mt-4 w-fit max-w-full justify-center flex sm:hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]',
};

/** Borde claro de 1 px sobre fondos oscuros: el gato es casi negro. */
const OUTLINE = {
  header:
    'dark:[filter:drop-shadow(1px_0_0_var(--fg-subtle))_drop-shadow(-1px_0_0_var(--fg-subtle))_drop-shadow(0_-1px_0_var(--fg-subtle))]',
  footer:
    '[filter:drop-shadow(1px_0_0_var(--color-footer-muted))_drop-shadow(-1px_0_0_var(--color-footer-muted))_drop-shadow(0_-1px_0_var(--color-footer-muted))]',
};

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/**
 * Animación del sitio, la que se elija en Configuración. Con movimiento reducido, las incluidas
 * se quedan quietas y los GIF subidos (que no traen imagen fija) no se muestran.
 */
export const SiteMascot: React.FC<{ placement: keyof typeof PLACEMENT }> = ({ placement }) => {
  const selected = useSiteMascot()?.selected;
  if (!selected || selected === NO_MASCOT) return null;

  const wrapper = cn('pointer-events-none overflow-hidden', PLACEMENT[placement]);
  if (!isBuiltinMascot(selected)) {
    return (
      // Un GIF propio no entra ni sale por los bordes: sin difuminado
      <span aria-hidden="true" data-testid={`mascot-${placement}`} className={cn(wrapper, '[mask-image:none]')}>
        <img
          src={mediaUrl(selected)}
          alt=""
          loading="lazy"
          className={cn(
            'block max-h-[76px] motion-reduce:hidden',
            placement === 'footer' ? 'max-w-[216px]' : 'max-w-[72px] min-[1440px]:max-w-36'
          )}
        />
      </span>
    );
  }

  const { gif, wide, still, height, foot, footStill } = BUILTIN_MASCOTS[selected];
  const imageClass = cn('block max-w-none [image-rendering:pixelated]', OUTLINE[placement]);
  return (
    <span aria-hidden="true" data-testid={`mascot-${placement}`} className={wrapper}>
      {placement === 'footer' ? (
        <picture>
          <source media={REDUCED_MOTION} srcSet={footStill} />
          <img src={foot} alt="" loading="lazy" width={216} height={76} className={imageClass} />
        </picture>
      ) : (
        <picture>
          <source media={REDUCED_MOTION} srcSet={still} width={72} height={height} />
          <source media="(min-width: 1440px)" srcSet={wide} width={144} height={height} />
          <img src={gif} alt="" loading="lazy" width={72} height={height} className={imageClass} />
        </picture>
      )}
    </span>
  );
};
