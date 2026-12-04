/**
 * Einstellungen → Hilfe (M6 C): Themen mit Suche und Screenshot, „In der App zeigen“,
 * Copilot-Fragefeld (mit Lizenz) bzw. „Mit Copilot verbinden“, Einführung und Einrichtung erneut starten.
 */
import { useMemo, useState } from 'react';
import { HILFE_GRUPPEN, HILFE_THEMEN, fettTeile, hilfeSuchen, markieren, themaNach, tourFortschritt, type HilfeThema, type TourStand } from '../../../../shared';
import type { MsKonto } from '../../../../shared/api';
import { Sym } from '../../komponenten/ui';
import { CopilotBereich } from '../../einrichtung/CopilotBereich';
import { BildLizenz } from '../../einrichtung/Bilder';

function Markiert({ text, q }: { text: string; q: string }) {
  return (
    <>
      {markieren(text, q).map((s, i) => (s.mark ? <mark key={i}>{s.t}</mark> : <span key={i}>{s.t}</span>))}
    </>
  );
}

function Absatz({ text, q }: { text: string; q: string }) {
  return (
    <p>
      {fettTeile(text).map((s, i) => (s.fett ? <b key={i}>{q ? <Markiert text={s.t} q={q} /> : s.t}</b> : <span key={i}>{q ? <Markiert text={s.t} q={q} /> : s.t}</span>))}
    </p>
  );
}

function HilfeBild({ thema }: { thema: HilfeThema }) {
  const [fehlt, setFehlt] = useState(false);
  if (!thema.bild || fehlt) return null;
  return (
    <div className="hi-bild">
      <img key={thema.bild} src={`./hilfe/${thema.bild}`} alt={`Screenshot: ${thema.titel}`} onError={() => setFehlt(true)} />
      <span className="hi-bild-z">Screenshot aus der App</span>
    </div>
  );
}

function CopilotVerbinden({ konto, setKonto, onVerbunden }: { konto: MsKonto | null; setKonto: (k: MsKonto) => void; onVerbunden: () => void }) {
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState<string | null>(null);
  const pruefen = async () => {
    setLaeuft(true);
    setMeldung(null);
    let k = konto;
    if (!k?.angemeldet) {
      const r = await window.api.msAnmelden();
      if (!r.konto) {
        setLaeuft(false);
        return setMeldung(r.fehler ?? 'Die Anmeldung hat nicht geklappt.');
      }
      k = r.konto;
    }
    const l = await window.api.copilotLizenz();
    setLaeuft(false);
    setKonto({ ...k, copilot: l.lizenz });
    if (l.lizenz) onVerbunden();
    else setMeldung(l.fehler ?? 'Für dieses Konto ist „Microsoft 365 Copilot“ nicht freigeschaltet. Die Hilfe hier funktioniert trotzdem vollständig.');
  };
  const ohneZugang = !!konto && !konto.eingerichtet;
  return (
    <div className="hi-verb">
      <div className="hi-verb-k">
        <Sym n="sparkles" />
        <div>
          <b>Mit Copilot verbinden</b>
          <small>Fragen in eigenen Worten stellen und Unterlagen einlesen lassen. Braucht die Lizenz „Microsoft 365 Copilot“.</small>
        </div>
        <span className="spacer" />
        <button type="button" className="btn" disabled={laeuft || ohneZugang} title={ohneZugang ? 'Erst unter Einstellungen → Outlook den Microsoft-Zugang eintragen' : undefined} onClick={() => void pruefen()}>
          {laeuft ? 'Wird geprüft …' : konto?.angemeldet ? 'Lizenz prüfen' : 'Anmelden und prüfen'}
        </button>
      </div>
      {meldung && <p className="kk-lead klein es-fehler">{meldung}</p>}
      <div className="ew-bild breit">
        <BildLizenz />
      </div>
      <small className="hi-klein">Keine Lizenz? Die Agentur kann sie im Microsoft-365-Admin-Center je Person zuweisen. Die Hilfe hier funktioniert immer – auch ohne KI.</small>
    </div>
  );
}

export function HilfeSeite({
  tour,
  konto,
  setKonto,
  onEinfuehrung,
  onZeigen,
  onEinrichtung,
  onCopilotVerbunden,
  startThema,
}: {
  tour: TourStand;
  konto: MsKonto | null;
  setKonto: (k: MsKonto) => void;
  onEinfuehrung: (vonVorn: boolean) => void;
  onZeigen: (schrittId: string) => void;
  onEinrichtung: () => void;
  onCopilotVerbunden: () => void;
  startThema?: string;
}) {
  const [q, setQ] = useState('');
  const [auswahl, setAuswahl] = useState(startThema ?? HILFE_THEMEN[0]!.id);
  const treffer = useMemo(() => (q.trim() ? hilfeSuchen(q) : null), [q]);
  const thema = themaNach(auswahl) ?? HILFE_THEMEN[0]!;
  const copilot = !!konto?.angemeldet && konto.copilot === true;
  const f = tourFortschritt(tour);
  const fortsetzen = tour.status === 'pausiert' || (tour.status === 'beendet' && tour.schritt > 0);

  const eintrag = (t: HilfeThema, klein?: React.ReactNode) => (
    <button type="button" key={t.id} className={`hi-t knopf-rein ${t.id === thema.id ? 'on' : ''}`} aria-current={t.id === thema.id} onClick={() => setAuswahl(t.id)}>
      <Sym n={t.symbol} />
      <div>
        <b>{q ? <Markiert text={t.titel} q={q} /> : t.titel}</b>
        {klein && <small>{klein}</small>}
      </div>
    </button>
  );

  return (
    <>
      <div className="kk-titel">
        <h3>
          <Sym n="help" /> Hilfe
        </h3>
        <span className="spacer" />
        {fortsetzen ? (
          <>
            <button type="button" className="btn sm" onClick={() => onEinfuehrung(false)}>
              <Sym n="play" /> Einführung fortsetzen · {f.nr}/{f.gesamt}
            </button>
            <button type="button" className="btn sm ghost" onClick={() => onEinfuehrung(true)}>
              Von vorn
            </button>
          </>
        ) : (
          <button type="button" className="btn sm" onClick={() => onEinfuehrung(true)}>
            <Sym n="play" /> {tour.status === 'fertig' ? 'Einführung erneut ansehen' : 'Einführung starten'}
          </button>
        )}
        <button type="button" className="btn sm ghost" onClick={onEinrichtung}>
          Einrichtung erneut starten
        </button>
      </div>
      <div className="hi-grid">
        <div className="hi-liste">
          <label className="kk-input hi-suche">
            <Sym n="search" />
            <input className="eingabe-rein" value={q} placeholder="Hilfe durchsuchen …" aria-label="Hilfe durchsuchen" onChange={(e) => setQ(e.target.value)} />
          </label>
          {treffer ? (
            <>
              <div className="hi-treffer-t">
                {treffer.length === 0 ? 'Keine Treffer' : `${treffer.length} ${treffer.length === 1 ? 'Treffer' : 'Treffer'} für „${q.trim()}“`}
              </div>
              {treffer.length === 0 && <div className="hi-leer">Andere Wörter versuchen{copilot ? ' oder Copilot fragen' : ''}.</div>}
              {treffer.map((t) => eintrag(t.thema, <Markiert text={t.thema.kurz} q={q} />))}
            </>
          ) : (
            HILFE_GRUPPEN.map((g) => (
              <div key={g} role="group" aria-label={g}>
                <div className="hi-g">{g}</div>
                {HILFE_THEMEN.filter((t) => t.gruppe === g).map((t) => eintrag(t))}
              </div>
            ))
          )}
        </div>
        <div className="hi-thema">
          <h4>
            <Sym n={thema.symbol} /> {thema.titel}
          </h4>
          {thema.text.map((t, i) => (
            <Absatz key={`${thema.id}-${i}`} text={t} q={q} />
          ))}
          <HilfeBild thema={thema} />
          {thema.zeigen && (
            <div className="hi-knoepfe">
              <button type="button" className="btn primary" onClick={() => onZeigen(thema.zeigen!)}>
                <Sym n="play" /> In der App zeigen
              </button>
              <span className="hi-klein">Schließt die Einstellungen und hebt die Stelle in der App hervor.</span>
            </div>
          )}
          {copilot ? (
            <CopilotBereich key={thema.id} thema={thema.id} titel="Copilot fragen" cls="hi-cp" />
          ) : (
            <CopilotVerbinden konto={konto} setKonto={setKonto} onVerbunden={onCopilotVerbunden} />
          )}
        </div>
      </div>
    </>
  );
}
