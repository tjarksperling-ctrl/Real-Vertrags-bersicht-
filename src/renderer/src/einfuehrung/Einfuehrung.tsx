/**
 * Einführung (M6 B): hebt in der echten App nacheinander 12 Stellen hervor (abgedunkelt, Sprechblase).
 * Zurück / Weiter / Überspringen / Pausieren / Beenden; der Fortschritt wird in den Einstellungen gespeichert.
 * Die App bleibt bedienbar (Klicks gehen durch die Abdunklung hindurch).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  TOUR_SCHRITTE,
  blasenPosition,
  tourBeenden,
  tourFortschritt,
  tourPausieren,
  tourSelektor,
  tourStarten,
  tourUeberspringen,
  tourWeiter,
  tourZurueck,
  type TourOrt,
  type TourStand,
} from '../../../shared';
import { Sym } from '../komponenten/ui';
import { useCopilotGespraech } from '../einrichtung/CopilotBereich';

interface Rechteck {
  left: number;
  top: number;
  width: number;
  height: number;
}

const gleich = (a: Rechteck | null, b: Rechteck | null) => !!a && !!b && a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height;

function TourCopilot({ tour }: { tour: string }) {
  const { verlauf, laeuft, fragen } = useCopilotGespraech({ tour });
  const [eingabe, setEingabe] = useState('');
  const letzte = [...verlauf].reverse().find((n) => n.von === 'cp');
  return (
    <>
      {letzte && <div className={`tour-cp-antwort ${letzte.fehler ? 'fehler' : ''}`}>{letzte.text}</div>}
      <form
        className="tour-cp"
        onSubmit={(e) => {
          e.preventDefault();
          void fragen(eingabe);
          setEingabe('');
        }}
      >
        <Sym n="sparkles" />
        <input className="eingabe-rein" value={eingabe} maxLength={400} placeholder={laeuft ? 'Copilot denkt nach …' : 'Copilot fragen: „Wozu ist das gut?“'} aria-label="Frage an Copilot" onChange={(e) => setEingabe(e.target.value)} />
      </form>
    </>
  );
}

export function Einfuehrung({ stand, onStand, onOrt, mitCopilot }: { stand: TourStand; onStand: (s: TourStand) => void; onOrt: (o: TourOrt) => void; mitCopilot: boolean }) {
  const schritt = TOUR_SCHRITTE[stand.schritt]!;
  const [ziel, setZiel] = useState<Rechteck | null>(null);
  const [fehlt, setFehlt] = useState(false);
  const [blase, setBlase] = useState({ width: 400, height: 220 });
  const [fenster, setFenster] = useState({ width: window.innerWidth, height: window.innerHeight });
  const blaseRef = useRef<HTMLDivElement>(null);
  const laeuft = stand.status === 'laeuft';

  // An den richtigen Ort gehen und das Ziel suchen (es erscheint evtl. erst nach dem Seitenwechsel).
  useEffect(() => {
    if (!laeuft) return;
    onOrt(schritt.ort);
    setZiel(null);
    setFehlt(false);
    let gescrollt = false;
    const start = Date.now();
    const t = window.setInterval(() => {
      const el = document.querySelector(tourSelektor(schritt.ziel));
      if (el) {
        if (!gescrollt) {
          el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
          gescrollt = true;
        }
        const r = el.getBoundingClientRect();
        const neu = { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) };
        setZiel((alt) => (gleich(alt, neu) ? alt : neu));
        setFehlt(false);
      } else if (Date.now() - start > 2500) {
        setZiel(null);
        setFehlt(true);
      }
      setFenster((f) => (f.width === window.innerWidth && f.height === window.innerHeight ? f : { width: window.innerWidth, height: window.innerHeight }));
    }, 150);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [laeuft, stand.schritt]);

  useLayoutEffect(() => {
    const b = blaseRef.current?.getBoundingClientRect();
    if (b && (Math.round(b.height) !== blase.height || Math.round(b.width) !== blase.width)) setBlase({ width: Math.round(b.width), height: Math.round(b.height) });
  });

  useEffect(() => {
    if (!laeuft) return;
    const taste = (e: KeyboardEvent) => {
      const imFeld = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.key === 'Escape') onStand(tourPausieren(stand));
      else if (!imFeld && e.key === 'ArrowRight') onStand(tourWeiter(stand));
      else if (!imFeld && e.key === 'ArrowLeft') onStand(tourZurueck(stand));
    };
    window.addEventListener('keydown', taste);
    return () => window.removeEventListener('keydown', taste);
  }, [laeuft, stand, onStand]);

  if (stand.status === 'pausiert') {
    const f = tourFortschritt(stand);
    return (
      <div className="tour-chip app-tour-chip" role="status">
        <Sym n="play" />
        <span>
          <b>Einführung pausiert</b> · Schritt {f.nr} von {f.gesamt}
        </span>
        <button type="button" className="btn sm primary" onClick={() => onStand(tourStarten(stand))}>
          Fortsetzen
        </button>
        <button type="button" className="tour-x knopf-rein" aria-label="Einführung beenden" title="Beenden" onClick={() => onStand(tourBeenden(stand))}>
          <Sym n="x" />
        </button>
      </div>
    );
  }
  if (!laeuft) return null;

  const p = 6;
  const spot = ziel ? { left: ziel.left - p, top: ziel.top - p, width: ziel.width + 2 * p, height: ziel.height + 2 * p } : null;
  const pos = spot ? blasenPosition(spot, fenster, blase) : { left: (fenster.width - blase.width) / 2, top: (fenster.height - blase.height) / 2, oben: false };
  const pfeil = spot ? Math.max(18, Math.min(blase.width - 30, spot.left + Math.min(spot.width / 2, 40) - pos.left)) : null;
  const f = tourFortschritt(stand);
  const letzter = stand.schritt === TOUR_SCHRITTE.length - 1 || stand.einzeln;

  return (
    <div className="tour-ov app-tour" aria-live="polite">
      {spot ? <div className="tour-spot" style={spot} /> : <div className="tour-dunkel" />}
      <div ref={blaseRef} className={`tour-blase ${pos.oben ? 'oben' : ''}`} role="dialog" aria-label={`Einführung: ${schritt.titel}`} style={{ left: pos.left, top: pos.top }}>
        {pfeil !== null && <div className="tour-pfeil" style={{ left: pfeil }} />}
        <div className="tour-k">
          <span className="tour-nr">{stand.einzeln ? 'In der App gezeigt' : `Schritt ${f.nr} von ${f.gesamt}`}</span>
          <span className="spacer" />
          <button type="button" className="tour-x knopf-rein" title="Beenden" aria-label="Einführung beenden" onClick={() => onStand(tourBeenden(stand))}>
            <Sym n="x" />
          </button>
        </div>
        <b>{schritt.titel}</b>
        <p>{schritt.text}</p>
        {fehlt && <p className="tour-fehlt">Diese Stelle ist gerade nicht zu sehen. „Überspringen“ geht zum nächsten Schritt.</p>}
        {mitCopilot && <TourCopilot key={schritt.id} tour={schritt.id} />}
        {!stand.einzeln && (
          <div className="tour-punkte" aria-hidden>
            {TOUR_SCHRITTE.map((t, j) => (
              <i key={t.id} className={j === stand.schritt ? 'on' : j < stand.schritt ? 'done' : ''} />
            ))}
          </div>
        )}
        <div className="tour-fuss">
          {!stand.einzeln && (
            <>
              <button type="button" className="btn sm" disabled={stand.schritt === 0} onClick={() => onStand(tourZurueck(stand))}>
                <Sym n="back" /> Zurück
              </button>
              <button type="button" className="btn sm ghost" onClick={() => onStand(tourPausieren(stand))}>
                <Sym n="pause" /> Pausieren
              </button>
            </>
          )}
          <span className="spacer" />
          {!letzter && (
            <button type="button" className="btn sm ghost" onClick={() => onStand(tourUeberspringen(stand))}>
              Überspringen
            </button>
          )}
          <button type="button" className="btn sm primary" autoFocus onClick={() => onStand(tourWeiter(stand))}>
            {letzter ? 'Fertig' : 'Weiter'} {!letzter && <Sym n="arrow" />}
          </button>
        </div>
      </div>
    </div>
  );
}
