/**
 * Einrichtungs-Assistent (M6 A): Willkommen → Anmelden → Copilot → Ihre Daten → Gemeinsamer Ordner → Fertig.
 * Mit Copilot-Lizenz und „Mit Copilot-Hilfe einrichten“ steht neben jedem Schritt der Copilot-Bereich,
 * sonst eine aufklappbare Erklärung mit Bild. Ziel: etwa 10 Minuten je PC.
 */
import { useEffect, useState } from 'react';
import { EINRICHTUNG_SCHRITTE, SCHRITT_HILFE, SCHRITT_NAME, kurzname, naechsterSchritt, vorigerSchritt, type EinrichtungSchritt } from '../../../shared';
import type { AblageOrt, AblageStand, MsKonto, OrdnerVorschlag, ProfilDaten } from '../../../shared/api';
import { Sym } from '../komponenten/ui';
import { ZugangBox } from '../dialoge/einst/Outlook';
import { BildAnmelden, BildKurzname, BildLizenz, BildOrdner, BildSync } from './Bilder';
import { CopilotBereich } from './CopilotBereich';
import logo from './logo.svg';

export interface EinrichtungErgebnis {
  mitCopilot: boolean;
  /** Einführung direkt im Anschluss starten. */
  einfuehrung: boolean;
  /** Neuer Speicherort (nur wenn anders als bisher) – der Wechsel lädt die Oberfläche neu. */
  ort: AblageOrt | null;
}

const ortGleich = (a: AblageOrt | null | undefined, b: AblageOrt | null | undefined) => !!a && !!b && a.art === b.art && (a.ordner ?? '') === (b.ordner ?? '');

function Erklaerung({ schritt, bild, offenStart = true }: { schritt: EinrichtungSchritt; bild?: React.ReactNode; offenStart?: boolean }) {
  const [offen, setOffen] = useState(offenStart);
  if (!offen)
    return (
      <button type="button" className="ew-erkl zu knopf-rein" onClick={() => setOffen(true)}>
        <Sym n="help" />
        <b>Erklärung</b>
        <span className="spacer" />
        <Sym n="down" />
      </button>
    );
  return (
    <div className="ew-erkl">
      <Sym n="help" />
      <b>Erklärung</b>
      <span className="spacer" />
      <button type="button" className="ew-erkl-zu knopf-rein" aria-label="Erklärung zuklappen" onClick={() => setOffen(false)}>
        <Sym n="x" />
      </button>
      <div className="ew-erkl-t">{SCHRITT_HILFE[schritt].erklaerung}</div>
      {bild && <div className="ew-bild">{bild}</div>}
    </div>
  );
}

export function Einrichtung({ ablage, onFertig, onSpaeter }: { ablage: AblageStand | null; onFertig: (e: EinrichtungErgebnis) => void; onSpaeter: () => void }) {
  const [schritt, setSchritt] = useState<EinrichtungSchritt>('willkommen');
  const [konto, setKonto] = useState<MsKonto | null>(null);
  const [anmeldung, setAnmeldung] = useState<'aus' | 'laeuft'>('aus');
  const [fehler, setFehler] = useState<string | null>(null);
  /** Eingetragene Anwendungs-/Verzeichnis-ID korrigieren (z. B. Tippfehler → AADSTS700016). */
  const [zugangAendern, setZugangAendern] = useState(false);
  const [lizenz, setLizenz] = useState<boolean | null>(null);
  /** Lizenzprüfung fehlgeschlagen (z. B. offline) – dann ohne KI weiter, später unter Einstellungen → Hilfe nachholen. */
  const [lizenzFehler, setLizenzFehler] = useState<string | null>(null);
  const [mitCopilot, setMitCopilot] = useState(true);
  const [daten, setDaten] = useState<ProfilDaten>({});
  const [kurzVonHand, setKurzVonHand] = useState(false);
  const [ordner, setOrdner] = useState<OrdnerVorschlag[] | null>(null);
  const [sucht, setSucht] = useState(false);
  const [ort, setOrt] = useState<AblageOrt | null>(null);
  const [eigener, setEigener] = useState<string | null>(null);

  const angemeldet = !!konto?.angemeldet;
  const copilotAn = angemeldet && lizenz === true && mitCopilot;

  useEffect(() => {
    void window.api.msKonto().then((k) => {
      setKonto(k);
      if (k.angemeldet) void lizenzPruefen(k);
    });
    void window.api.profil().then((p) => setDaten((d) => ({ ...p, ...d })));
  }, []);

  const lizenzPruefen = async (k: MsKonto) => {
    if (typeof k.copilot === 'boolean') return setLizenz(k.copilot);
    setLizenzFehler(null);
    const r = await window.api.copilotLizenz().catch((e: unknown) => ({ lizenz: null, fehler: e instanceof Error ? e.message : String(e) }));
    setLizenz(r.lizenz);
    if (r.lizenz === null) setLizenzFehler(r.fehler ?? 'Die Lizenz ließ sich nicht prüfen.');
  };

  const anmelden = async () => {
    setAnmeldung('laeuft');
    setFehler(null);
    const r = await window.api.msAnmelden();
    setAnmeldung('aus');
    if (!r.konto) return setFehler(r.fehler ?? 'Die Anmeldung hat nicht geklappt. Bitte erneut versuchen.');
    setKonto(r.konto);
    await lizenzPruefen(r.konto);
    setSchritt('copilot');
  };

  const suchen = async () => {
    setSucht(true);
    const l = await window.api.ordnerSuchen();
    setOrdner(l);
    setSucht(false);
    if (!ort) {
      const aktuell = ablage?.ort;
      const vorschlag = l.find((o) => o.vorhanden) ?? l.find((o) => o.art === 'sharepoint');
      if (aktuell && aktuell.art !== 'lokal') setOrt(aktuell);
      else if (vorschlag) setOrt({ art: vorschlag.art, ordner: vorschlag.pfad });
      else setOrt(aktuell ?? { art: 'lokal', ordner: null });
    }
  };

  const gehe = async (s: EinrichtungSchritt) => {
    if (s === 'daten' && angemeldet && !daten.mail) {
      const d = await window.api.einrichtungDaten();
      if (d) setDaten((alt) => ({ ...d, ...Object.fromEntries(Object.entries(alt).filter(([, v]) => !!v)) }));
    }
    if (s === 'ordner' && ordner === null) void suchen();
    setSchritt(s);
  };

  const fertig = async (einfuehrung: boolean) => {
    const p: ProfilDaten = { ...daten, kurzname: (daten.kurzname || kurzname(daten.name ?? '')).trim() };
    if (p.name || p.kurzname) await window.api.profilSetzen(p);
    onFertig({ mitCopilot: copilotAn, einfuehrung, ort: ort && !ortGleich(ort, ablage?.ort) ? ort : null });
  };

  const i = EINRICHTUNG_SCHRITTE.indexOf(schritt);
  const sichtbar = EINRICHTUNG_SCHRITTE.filter((s) => s !== 'copilot' || angemeldet || schritt === 'copilot');
  const nr = sichtbar.indexOf(schritt);

  let inhalt: React.ReactNode;
  let weiter: React.ReactNode = 'Weiter';
  let fussInfo = '';
  let weiterAus = false;
  let copilot = copilotAn && schritt !== 'willkommen' && schritt !== 'copilot' && schritt !== 'fertig';

  if (schritt === 'willkommen') {
    fussInfo = 'Kundendaten bleiben im Microsoft-365-Konto der Agentur.';
    weiter = (
      <>
        Los geht’s <Sym n="arrow" />
      </>
    );
    inhalt = (
      <>
        <div className="ew-hero">
          <img className="ew-logo gross" src={logo} alt="" />
          <div>
            <h3>Willkommen bei der Vertragsübersicht</h3>
            <p className="kk-lead">In wenigen Schritten ist alles bereit. Sie brauchen nur Ihr Microsoft-365-Konto der Agentur. Alles lässt sich später unter Einstellungen ändern.</p>
          </div>
        </div>
        <div className="ew-liste">
          {(
            [
              ['user', 'Mit Microsoft anmelden', 'Outlook, Kalender und – falls vorhanden – Copilot', 2],
              ['sparkles', 'Copilot-Hilfe', 'Nur mit Lizenz „Microsoft 365 Copilot“, sonst bebilderte Erklärung', 1],
              ['sliders', 'Ihre Daten prüfen', 'Name, E-Mail, Agentur – kommt automatisch aus Microsoft', 2],
              ['folder', 'Gemeinsamen Ordner wählen', 'Damit das Team dieselben Kunden sieht', 3],
              ['play', 'Kurze Einführung', 'Zeigt die wichtigsten Knöpfe direkt in der App', 5],
            ] as const
          ).map(([s, t, k, m]) => (
            <div key={t}>
              <Sym n={s} />
              <div>
                <b>{t}</b>
                <small>{k}</small>
              </div>
              <span className="ew-min">{m} Min.</span>
            </div>
          ))}
        </div>
      </>
    );
  } else if (schritt === 'anmelden') {
    fussInfo = 'Ohne Anmeldung geht es auch: dann ohne Outlook, Kalender und KI.';
    const ohneZugang = !!konto && (!konto.eingerichtet || (zugangAendern && !konto.fest));
    inhalt = (
      <>
        <h3 className="ew-h">Mit Microsoft anmelden</h3>
        <p className="kk-lead">Ein Klick öffnet den Browser. Melden Sie sich dort mit Ihrem Konto der Agentur an und bestätigen Sie. Die App sieht Ihr Passwort nie.</p>
        {angemeldet ? (
          <div className="ew-angemeldet">
            <Sym n="check" /> Angemeldet als <b>{konto?.name}</b> · {konto?.mail}
          </div>
        ) : (
          <div className="ew-anm">
            <span className="es-ms">
              <i />
              <i />
              <i />
              <i />
            </span>
            <div>
              <b>Microsoft 365</b>
              <small>Outlook · Kalender · Copilot · OneDrive</small>
            </div>
            <span className="spacer" />
            <button type="button" className="btn primary gross" disabled={!konto?.eingerichtet || anmeldung === 'laeuft'} onClick={() => void anmelden()}>
              <Sym n="user" /> {anmeldung === 'laeuft' ? 'Browser geöffnet …' : 'Mit Microsoft anmelden'}
            </button>
          </div>
        )}
        {fehler && (
          <div className="ew-warn">
            <Sym n="info" /> {fehler}
            {konto?.eingerichtet && !konto.fest && !zugangAendern && (
              <button type="button" className="btn ghost klein" onClick={() => setZugangAendern(true)}>
                Nummern prüfen / ändern …
              </button>
            )}
          </div>
        )}
        {ohneZugang ? (
          <div className="ew-not">
            <ZugangBox
              onAbbrechen={konto?.eingerichtet ? () => setZugangAendern(false) : undefined}
              onFertig={async () => {
                if (konto?.eingerichtet) await window.api.msAbmelden(); // korrigierte Nummern: alte Anmeldung verwerfen
                setZugangAendern(false);
                setFehler(null);
                setKonto(await window.api.msKonto());
              }}
            />
          </div>
        ) : konto?.fest ? (
          <div className="ew-ok">
            <Sym n="check" /> Zugang der Agentur ist eingebaut – nichts einzutragen.
          </div>
        ) : null}
        <Erklaerung schritt="anmelden" bild={<BildAnmelden />} offenStart={!ohneZugang} />
      </>
    );
    if (!angemeldet) weiter = 'Ohne Anmeldung weiter';
  } else if (schritt === 'copilot') {
    weiter = (
      <>
        {lizenz && mitCopilot ? 'Mit Copilot weiter' : 'Ohne KI weiter'} <Sym n="arrow" />
      </>
    );
    weiterAus = lizenz === null && angemeldet && !lizenzFehler;
    inhalt = (
      <>
        <div className="ew-angemeldet">
          <Sym n="check" /> Angemeldet als <b>{konto?.name}</b> · {konto?.mail}
        </div>
        {lizenz === null && lizenzFehler ? (
          <>
            <div className="ew-warn">
              <Sym n="info" /> Die Copilot-Lizenz ließ sich gerade nicht prüfen. {lizenzFehler}
            </div>
            <p className="kk-lead">Sie können ohne KI weitermachen und Copilot später unter Einstellungen → Hilfe → „Mit Copilot verbinden“ nachholen.</p>
            <div className="ew-zeile">
              <button type="button" className="btn" onClick={() => konto && void lizenzPruefen({ ...konto, copilot: null })}>
                <Sym n="sync" /> Erneut prüfen
              </button>
            </div>
          </>
        ) : lizenz === null ? (
          <p className="kk-lead">Lizenz wird geprüft …</p>
        ) : lizenz ? (
          <>
            <h3 className="ew-h">
              <Sym n="sparkles" /> Copilot-Lizenz gefunden
            </h3>
            <p className="kk-lead">Ihr Konto hat „Microsoft 365 Copilot“. Copilot kann Sie durch die restliche Einrichtung begleiten, Fragen beantworten und später Unterlagen einlesen.</p>
            <div className="ew-wahl" role="radiogroup" aria-label="Einrichtung mit oder ohne Copilot">
              <button type="button" role="radio" aria-checked={mitCopilot} className={`kk-anb knopf-rein ${mitCopilot ? 'on' : ''}`} onClick={() => setMitCopilot(true)}>
                <span className="ew-wsym">
                  <Sym n="sparkles" />
                </span>
                <div>
                  <b>Mit Copilot-Hilfe einrichten</b>
                  <small>Neben jedem Schritt erklärt Copilot, was zu tun ist, und beantwortet Fragen. Empfohlen.</small>
                </div>
                {mitCopilot && (
                  <span className="kk-sel">
                    <Sym n="check" />
                  </span>
                )}
                <span className="ew-empf">Empfohlen</span>
              </button>
              <button type="button" role="radio" aria-checked={!mitCopilot} className={`kk-anb knopf-rein ${!mitCopilot ? 'on' : ''}`} onClick={() => setMitCopilot(false)}>
                <span className="ew-wsym grau">
                  <Sym n="file" />
                </span>
                <div>
                  <b>Ohne KI einrichten</b>
                  <small>Jeder Schritt hat eine Erklärung mit Bild. Copilot lässt sich später unter Hilfe verbinden.</small>
                </div>
                {!mitCopilot && (
                  <span className="kk-sel">
                    <Sym n="check" />
                  </span>
                )}
              </button>
            </div>
            <div className="ew-info">
              <Sym n="lock" /> Copilot bekommt nur die Hilfetexte der App und Ihre Fragen. Kundendaten gehen nie an Copilot – außer Sie lesen selbst Unterlagen ein (dann ohne Namen).
            </div>
          </>
        ) : (
          <>
            <h3 className="ew-h">Keine Copilot-Lizenz – das ist in Ordnung</h3>
            <p className="kk-lead">
              Für Ihr Konto ist „Microsoft 365 Copilot“ nicht freigeschaltet. Die App funktioniert ohne Einschränkung, nur die KI-Hilfe und das Einlesen von Unterlagen fehlen. Jeder Schritt hat eine Erklärung
              mit Bild.
            </p>
            <div className="ew-bild breit">
              <BildLizenz />
            </div>
            <div className="ew-info">
              <Sym n="info" /> Später nachholen: Lizenz in der Agentur freischalten lassen, dann Einstellungen → Hilfe → „Mit Copilot verbinden“.
            </div>
          </>
        )}
      </>
    );
  } else if (schritt === 'daten') {
    const feld = (label: string, k: keyof ProfilDaten, tag: boolean, ph = '') => (
      <div className="ew-feld">
        <label htmlFor={`ew-${k}`}>{label}</label>
        <div className="kk-input ew-input">
          <input
            id={`ew-${k}`}
            className="eingabe-rein"
            value={daten[k] ?? ''}
            placeholder={ph}
            onChange={(e) => {
              const v = e.target.value;
              setDaten((d) => ({ ...d, [k]: v, ...(k === 'name' && !kurzVonHand ? { kurzname: kurzname(v) } : {}) }));
              if (k === 'kurzname') setKurzVonHand(true);
            }}
          />
          {tag && angemeldet && daten[k] && <span className="ew-tag">aus Microsoft</span>}
        </div>
      </div>
    );
    weiterAus = !(daten.kurzname || daten.name)?.trim();
    inhalt = (
      <>
        <h3 className="ew-h">Ihre Daten</h3>
        <p className="kk-lead">{angemeldet ? 'Die App hat Ihre Angaben aus Microsoft übernommen. Bitte kurz prüfen – alles bleibt änderbar.' : 'Bitte Ihren Namen eintragen – alles bleibt änderbar.'}</p>
        <div className="ew-felder">
          {feld('Ihr Name', 'name', true, 'Vorname Nachname')}
          {feld('Kurzname in der App', 'kurzname', false, 'z. B. Tjark S.')}
          {feld('E-Mail (Outlook-Konto)', 'mail', true, angemeldet ? '' : 'kommt mit der Microsoft-Anmeldung')}
          {feld('Agentur', 'agentur', true)}
        </div>
        <div className="ew-hinweis-k">
          <Sym n="info" /> Der Kurzname steht bei Aufgaben und zeigt dem Team, wer gerade in einer Übersicht arbeitet.
        </div>
        {!copilot && <Erklaerung schritt="daten" bild={<BildKurzname name={daten.kurzname || 'Tjark S.'} />} />}
      </>
    );
  } else if (schritt === 'ordner') {
    const gefunden = (ordner ?? []).filter((o) => o.art === 'sharepoint' || o.art === 'onedrive');
    const waehlbar = (o: AblageOrt, sym: string, titel: string, klein: React.ReactNode, team?: React.ReactNode) => {
      const an = ortGleich(ort, o);
      return (
        <button type="button" key={`${o.art}-${o.ordner}`} className={`ew-ordner knopf-rein ${an ? 'on' : ''}`} aria-pressed={an} onClick={() => setOrt(o)}>
          <span className={`ew-osym ${an ? '' : 'grau'}`}>
            <Sym n={sym} />
          </span>
          <div>
            <b>{titel}</b>
            <small>{klein}</small>
            {team}
          </div>
          {an && (
            <span className="kk-sel">
              <Sym n="check" />
            </span>
          )}
        </button>
      );
    };
    const lokal = waehlbar({ art: 'lokal', ordner: null }, 'monitor', 'Nur auf diesem Computer', 'Zum Ausprobieren · später jederzeit umziehen, nichts geht verloren');
    const eigen = eigener && !gefunden.some((o) => o.pfad === eigener) ? waehlbar({ art: 'sharepoint', ordner: eigener }, 'folder', eigener.split(/[\\/]/).pop() ?? eigener, eigener) : null;
    const waehlen = async () => {
      const p = await window.api.ordnerWaehlen();
      if (p) {
        setEigener(p);
        setOrt({ art: 'sharepoint', ordner: p });
      }
    };
    if (ordner === null || sucht) inhalt = <p className="kk-lead">Synchronisierte Ordner werden gesucht …</p>;
    else if (gefunden.length > 0)
      inhalt = (
        <>
          <h3 className="ew-h">Gemeinsamer Ordner</h3>
          <p className="kk-lead">Damit alle im Team dieselben Kunden sehen, speichert die App in einem SharePoint-Ordner, den OneDrive auf diesen PC synchronisiert. Die App hat gesucht und das gefunden:</p>
          {gefunden.slice(0, 4).map((o) =>
            waehlbar(
              { art: o.art, ordner: o.pfad },
              'folder',
              o.name,
              <>
                {o.pfad} · {o.art === 'onedrive' ? 'Ihr persönlicher OneDrive – nur Sie sehen die Daten' : 'von OneDrive synchronisiert'}
              </>,
              o.vorhanden ? (
                <span className="ew-team">
                  <Sym n="user" /> Schon eingerichtet{o.personen ? ` · ${o.personen} ${o.personen === 1 ? 'Person' : 'Personen'}` : ''}
                </span>
              ) : undefined,
            ),
          )}
          {eigen}
          {lokal}
          <div className="ew-zeile">
            <button type="button" className="btn" onClick={() => void waehlen()}>
              <Sym n="folder" /> Anderen Ordner wählen …
            </button>
            <button type="button" className="btn ghost" onClick={() => void suchen()}>
              <Sym n="sync" /> Erneut suchen
            </button>
          </div>
          {!copilot && <Erklaerung schritt="ordner" bild={<BildOrdner {...(daten.agentur ? { agentur: daten.agentur } : {})} />} offenStart={false} />}
        </>
      );
    else
      inhalt = (
        <>
          <h3 className="ew-h">Gemeinsamer Ordner</h3>
          <div className="ew-warn">
            <Sym n="info" /> Auf diesem PC ist noch kein Ordner der Agentur synchronisiert.
          </div>
          <p className="kk-lead">So holen Sie ihn in 3 Schritten auf den PC – danach „Erneut suchen“:</p>
          <ol className="ew-ol">
            <li>
              Im Browser SharePoint der Agentur öffnen und zum Ordner <b>„Vertragsübersicht“</b> gehen.
            </li>
            <li>
              Oben auf <b>„Synchronisieren“</b> klicken und OneDrive öffnen lassen.
            </li>
            <li>Warten, bis im Explorer links der Name der Agentur mit grünem Haken erscheint.</li>
          </ol>
          <div className="ew-bild breit zwei">
            <div>
              <BildSync />
            </div>
            <div>
              <BildOrdner {...(daten.agentur ? { agentur: daten.agentur } : {})} />
            </div>
          </div>
          <div className="ew-zeile">
            <button type="button" className="btn primary" onClick={() => void suchen()}>
              <Sym n="sync" /> Erneut suchen
            </button>
            <button type="button" className="btn" onClick={() => void waehlen()}>
              <Sym n="folder" /> Ordner selbst wählen …
            </button>
          </div>
          {eigen}
          {lokal}
        </>
      );
    weiterAus = !ort || sucht;
  } else {
    copilot = false;
    const ordnerName = ort?.art === 'lokal' ? 'Nur dieser Computer' : (ordner?.find((o) => o.pfad === ort?.ordner)?.name ?? ort?.ordner?.split(/[\\/]/).pop() ?? '–');
    inhalt = (
      <>
        <div className="ew-fertig">
          <span className="ew-haken">
            <Sym n="check" />
          </span>
          <h3>Alles bereit!</h3>
          <p className="kk-lead">Die Vertragsübersicht ist eingerichtet. Möchten Sie eine kurze Einführung? Sie zeigt in 12 Schritten direkt in der App, wo alles ist – mit Pausieren und Überspringen.</p>
        </div>
        <div className="ew-zus">
          <div>
            <Sym n={angemeldet ? 'check' : 'info'} />
            <span>{angemeldet ? <>Angemeldet als <b>{konto?.name}</b></> : <>Nicht bei Microsoft angemeldet – später unter Einstellungen → Outlook</>}</span>
          </div>
          {angemeldet && (
            <div>
              <Sym n={copilotAn ? 'check' : 'info'} />
              <span>{copilotAn ? <>Copilot-Hilfe <b>verbunden</b></> : <>Copilot-Hilfe <b>aus</b> – später unter Einstellungen → Hilfe</>}</span>
            </div>
          )}
          <div>
            <Sym n="check" />
            <span>
              Speicherort <b>{ordnerName}</b>
            </span>
          </div>
          {angemeldet && (
            <div>
              <Sym n="check" />
              <span>
                Outlook und Kalender <b>bereit</b>
              </span>
            </div>
          )}
        </div>
        <div className="ew-info">
          <Sym n="help" /> Hilfe finden Sie jederzeit unter Einstellungen → Hilfe. Dort lässt sich auch die Einrichtung erneut starten.
        </div>
      </>
    );
  }

  const h = SCHRITT_HILFE[schritt];
  return (
    <div className="overlay ew-ov">
      <div className={`sheet ew1 ${copilot ? 'mit-cp' : ''}`} role="dialog" aria-label="Vertragsübersicht einrichten">
        <header className="ew-kopf">
          <img className="ew-logo" src={logo} alt="" />
          <div>
            <h2>Vertragsübersicht einrichten</h2>
            <p>
              Schritt {nr + 1} von {sichtbar.length} · dauert etwa 10 Minuten
            </p>
          </div>
          <span className="spacer" />
          <div className="ew-balken">
            <i style={{ width: `${Math.round(((nr + 1) / sichtbar.length) * 100)}%` }} />
          </div>
        </header>
        <div className="ew-grid">
          <nav className="ew-steps" aria-label="Schritte">
            {sichtbar.map((s, j) => {
              const k = EINRICHTUNG_SCHRITTE.indexOf(s);
              return (
                <div key={s} className={`ew-st ${k < i ? 'done' : k === i ? 'on' : ''}`} aria-current={k === i ? 'step' : undefined}>
                  <span className="ew-nr">{k < i ? <Sym n="check" /> : j + 1}</span>
                  {SCHRITT_NAME[s]}
                </div>
              );
            })}
          </nav>
          <div className="ew-body">{inhalt}</div>
          {copilot && <CopilotBereich schritt={schritt} start={h.copilot} vorschlaege={h.fragen} />}
        </div>
        <footer>
          {schritt !== 'willkommen' && (
            <button type="button" className="btn" onClick={() => void gehe(vorigerSchritt(schritt, angemeldet))}>
              <Sym n="back" /> Zurück
            </button>
          )}
          {fussInfo && (
            <span className="kk-fuss">
              <Sym n="info" /> {fussInfo}
            </span>
          )}
          <span className="spacer" />
          {schritt === 'fertig' ? (
            <>
              <button type="button" className="btn" onClick={() => void fertig(false)}>
                Später
              </button>
              <button type="button" className="btn primary" autoFocus onClick={() => void fertig(true)}>
                <Sym n="play" /> Einführung starten
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn ghost" onClick={onSpaeter}>
                Später einrichten
              </button>
              <button type="button" className="btn primary" disabled={weiterAus} onClick={() => void gehe(naechsterSchritt(schritt, angemeldet))}>
                {weiter}
              </button>
            </>
          )}
        </footer>
      </div>
    </div>
  );
}
