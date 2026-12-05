/**
 * Copilot-Bereich (M6): Gespräch zu einem Einrichtungsschritt, Einführungsschritt oder Hilfethema.
 * Gesendet werden nur die Frage (bereinigt) und Hilfetexte – nie Kundendaten.
 */
import { useEffect, useRef, useState } from 'react';
import type { CopilotFrage, EinrichtungSchritt } from '../../../shared';
import { themaNach } from '../../../shared';
import { Sym } from '../komponenten/ui';

interface Nachricht {
  von: 'ich' | 'cp';
  text: string;
  quelle?: string;
  fehler?: boolean;
}

export function useCopilotGespraech(kontext: Omit<CopilotFrage, 'frage'>, start?: string) {
  const [verlauf, setVerlauf] = useState<Nachricht[]>(start ? [{ von: 'cp', text: start }] : []);
  const [laeuft, setLaeuft] = useState(false);
  const schluessel = `${kontext.schritt ?? ''}|${kontext.tour ?? ''}|${kontext.thema ?? ''}`;
  useEffect(() => {
    setVerlauf(start ? [{ von: 'cp', text: start }] : []);
  }, [schluessel, start]);
  const fragen = async (frage: string) => {
    const f = frage.trim();
    if (!f || laeuft) return;
    setVerlauf((v) => [...v, { von: 'ich', text: f }]);
    setLaeuft(true);
    const r = await window.api.hilfeFragen({ ...kontext, frage: f });
    setLaeuft(false);
    const t = r.themen?.[0] ? themaNach(r.themen[0]) : undefined;
    setVerlauf((v) => [...v, r.ok ? { von: 'cp', text: r.text ?? '', ...(t ? { quelle: t.titel } : {}) } : { von: 'cp', text: r.fehler ?? 'Keine Antwort.', fehler: true }]);
  };
  return { verlauf, laeuft, fragen };
}

export function CopilotBereich({
  schritt,
  thema,
  tour,
  start,
  vorschlaege = [],
  titel = 'Copilot hilft',
  cls = 'ew-cp',
}: {
  schritt?: EinrichtungSchritt;
  thema?: string;
  tour?: string;
  start?: string;
  vorschlaege?: string[];
  titel?: string;
  cls?: string;
}) {
  const { verlauf, laeuft, fragen } = useCopilotGespraech({ ...(schritt ? { schritt } : {}), ...(thema ? { thema } : {}), ...(tour ? { tour } : {}) }, start);
  const [eingabe, setEingabe] = useState('');
  const ende = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ende.current?.scrollIntoView?.({ block: 'end' });
  }, [verlauf.length, laeuft]);
  const offen = vorschlaege.filter((v) => !verlauf.some((n) => n.von === 'ich' && n.text === v));
  return (
    <aside className={cls} aria-label="Copilot">
      <div className="cp-kopf">
        <Sym n="sparkles" />
        <b>{titel}</b>
        <span className="spacer" />
        <span className="cp-an">verbunden</span>
      </div>
      <div className="cp-verlauf" role="log" aria-live="polite">
        {verlauf.map((n, i) => (
          <div key={i} className={`cp-msg ${n.von === 'ich' ? 'me' : ''} ${n.fehler ? 'fehler' : ''}`}>
            {n.text}
            {n.quelle && <span className="cp-quelle">Quelle: Hilfe „{n.quelle}“</span>}
          </div>
        ))}
        {laeuft && <div className="cp-msg cp-denkt">Copilot denkt nach …</div>}
        {offen.length > 0 && (
          <div className="cp-chips">
            {offen.map((v) => (
              <button key={v} type="button" className="cp-chip knopf-rein" disabled={laeuft} onClick={() => void fragen(v)}>
                {v}
              </button>
            ))}
          </div>
        )}
        <div ref={ende} />
      </div>
      <form
        className="cp-in"
        onSubmit={(e) => {
          e.preventDefault();
          void fragen(eingabe);
          setEingabe('');
        }}
      >
        <input className="cp-feld eingabe-rein" value={eingabe} maxLength={400} placeholder={schritt ? 'Frage zu diesem Schritt …' : 'Ihre Frage zur App …'} aria-label="Frage an Copilot" onChange={(e) => setEingabe(e.target.value)} />
        <button type="submit" className="cp-send knopf-rein" aria-label="Frage senden" disabled={!eingabe.trim() || laeuft}>
          <Sym n="send" />
        </button>
      </form>
      <div className="cp-hinweis">
        <Sym n="lock" /> Copilot sieht nur die Hilfetexte und Ihre Frage – nie Kundendaten.
      </div>
    </aside>
  );
}
