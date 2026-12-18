'use client';

import { flushSync } from 'react-dom';
import { useEffect, useRef, useState } from 'react';

export type TrailerKind = 'recording' | 'source' | 'concept';
type Locale = 'pt' | 'en';

const strings = {
  pt: {
    play: 'Assistir trailer',
    recording: 'Trailer com gravação real do projeto',
    source: 'Trailer com trechos do código-fonte',
    concept: 'Trailer conceitual — não é uma demo funcional',
    error: 'Não foi possível reproduzir o trailer. Tente novamente.',
    retry: 'Tentar novamente',
  },
  en: {
    play: 'Watch trailer',
    recording: 'Trailer with actual project footage',
    source: 'Trailer with source code excerpts',
    concept: 'Concept trailer — not a functional demo',
    error: 'The trailer could not be played. Please try again.',
    retry: 'Try again',
  },
};

export function ProjectTrailer({ id, name, kind, locale }: {
  id: string; name: string; kind: TrailerKind; locale: Locale;
}) {
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const copy = strings[locale];
  const base = '/filmes/' + id + '-trailer';
  const descriptionId = 'trailer-description-' + id;
  const syncCaptions = () => {
    const tracks = ref.current?.textTracks;
    if (!tracks) return;
    for (let i = 0; i < tracks.length; i++) {
      tracks[i].mode = tracks[i].language === (locale === 'pt' ? 'pt-BR' : 'en') ? 'showing' : 'disabled';
    }
  };

  useEffect(() => {
    if (started) ref.current?.focus({ preventScroll: true });
  }, [started]);
  // Preserve playback when the site's language changes, but switch captions.
  useEffect(syncCaptions, [locale, started]);

  function play() {
    setFailed(false);
    // Mount and request playback inside the original user gesture (including Safari).
    flushSync(() => setStarted(true));
    const video = ref.current;
    if (!video) return;
    void video.play().catch(error => {
      if (ref.current !== video || error.name === 'AbortError') return;
      // If a browser blocks sound, leave its native play button accessible.
      if (error.name === 'NotAllowedError') return;
      setStarted(false);
      setFailed(true);
    });
  }

  return <div className="liquid-media" data-trailer={id} data-trailer-kind={kind}>
    <div className="liquid-film-frame">
    {started ? <video
      ref={ref}
      controls
      playsInline
      preload="metadata"
      poster={base + '.webp'}
      src={base + '.mp4'}
      tabIndex={0}
      aria-label={copy.play + ': ' + name}
      aria-describedby={descriptionId}
      onLoadedMetadata={syncCaptions}
      onError={() => { setStarted(false); setFailed(true); }}
    >
      <track kind="captions" src={base + '.pt.vtt'} srcLang="pt-BR" label="Português (Brasil)" default={locale === 'pt'} />
      <track kind="captions" src={base + '.en.vtt'} srcLang="en" label="English" default={locale === 'en'} />
    </video> : <button type="button" className="liquid-film-button" onClick={play}
      aria-label={(failed ? copy.retry : copy.play) + ': ' + name} aria-describedby={descriptionId}>
      <img src={base + '.webp'} alt="" width={1280} height={720} loading="lazy" />
      <span className="liquid-film-play"><b aria-hidden="true">▶</b><span>{failed ? copy.retry : copy.play}</span></span>
    </button>}
    </div>
    <div className="liquid-film-caption"><small id={descriptionId}>{copy[kind]}</small><span>HD · PT / EN</span></div>
    {failed && <p className="liquid-film-error" role="alert">{copy.error}</p>}
  </div>;
}
