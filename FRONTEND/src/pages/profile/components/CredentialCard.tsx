import React from 'react';
import ReflectiveCard from '@/components/reactbits/ReflectiveCard/ReflectiveCard';
import { BRAND, LOGO_URL } from '@/config/brand';
import { Avatar } from '@/components/ui/Avatar';
import { CARD_HEIGHT, CARD_WIDTH, type Credential } from '@/helpers/credentialImage';

/** Credencial del CEIS en pantalla. El PNG descargable lo dibuja helpers/credentialImage con los mismos datos. */
export const CredentialCard: React.FC<{ credential: Credential }> = ({ credential }) => (
  <ReflectiveCard
    theme="light"
    tint={BRAND.dark}
    roughness={0.42}
    glare={0.35}
    shine={0.9}
    width={CARD_WIDTH}
    height={CARD_HEIGHT}
    className="ceis-credential"
  >
    {/* Mismo degradado y marca de agua que el PNG */}
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-3xl bg-linear-160 from-transparent from-30% to-ceis-primary/60">
      <img src={LOGO_URL} alt="" className="absolute -bottom-14 -right-15 h-68 w-68 max-w-none opacity-10" />
    </div>

    <div className="flex items-center gap-2.5 text-white">
      <img src={LOGO_URL} alt="" className="h-11 w-11" />
      <div className="leading-tight">
        <p className="text-lg font-bold tracking-tight">CEIS</p>
        <p className="text-[11px] text-white/80">Universidad de Cartagena</p>
      </div>
    </div>

    <Avatar name={credential.name} src={credential.photo} shape="photo" className="mt-6 h-36 w-36 text-5xl ring-white/30 bg-white/15 text-white dark:bg-white/15 dark:text-white" />

    <div className="mt-auto text-white">
      <h2 className="line-clamp-2 text-2xl font-semibold leading-[1.15] tracking-tight text-balance">{credential.name}</h2>
      <p className="mt-1 line-clamp-2 text-[13px] font-medium text-[#a5ece4]">{credential.title}</p>
      <dl className="mt-4 flex items-end justify-between gap-4 text-sm">
        <div className="min-w-0">
          <dt className="text-[11px] text-white/75">{credential.idLabel}</dt>
          <dd className="truncate font-semibold tabular-nums">{credential.idValue}</dd>
        </div>
        <div className="shrink-0 text-right">
          <dt className="text-[11px] text-white/75">Vigencia</dt>
          <dd className="font-semibold tabular-nums">{credential.period}</dd>
        </div>
      </dl>
    </div>
  </ReflectiveCard>
);

export default CredentialCard;
