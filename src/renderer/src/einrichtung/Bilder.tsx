/** Schematische Bilder für Erklärungen (M6) – vereinfacht, keine echten Microsoft-Screenshots. */
function Browser({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <div className="sk-win">
      <div className="sk-bar">
        <i />
        <i />
        <i />
        <span>{titel}</span>
      </div>
      <div className="sk-in">{children}</div>
    </div>
  );
}

export function BildAnmelden() {
  return (
    <Browser titel="login.microsoftonline.com">
      <div className="sk-login">
        <div className="es-ms">
          <i />
          <i />
          <i />
          <i />
        </div>
        <b>Anmelden</b>
        <div className="sk-feld">name@agentur.de</div>
        <div className="sk-feld">••••••••</div>
        <span className="sk-knopf">Anmelden</span>
        <small>Danach: „Akzeptieren“ und zurück zur App</small>
      </div>
    </Browser>
  );
}

export function BildSync() {
  return (
    <Browser titel="SharePoint der Agentur › Vertragsübersicht">
      <div className="sk-sp">
        <div className="sk-sp-l">
          <span>+ Neu</span>
          <span>Hochladen</span>
          <span className="sk-hl">⟳ Synchronisieren</span>
          <span>…</span>
        </div>
        <div className="sk-sp-d">
          <span className="sk-ord" />
          Dokumente › <b>Vertragsübersicht</b>
        </div>
        <div className="sk-pfeil">① Ordner öffnen → ② „Synchronisieren“ → ③ OneDrive bestätigen</div>
      </div>
    </Browser>
  );
}

export function BildOrdner({ agentur }: { agentur?: string }) {
  const a = agentur || 'Agentur';
  return (
    <div className="sk-explorer">
      <div className="sk-ex-l">
        <span className="sk-wolke">☁ OneDrive – {a}</span>
        <span className="sk-hl2">🏢 {a}</span>
        <span>💻 Dieser PC</span>
      </div>
      <div className="sk-ex-r">
        <span className="sk-ord" />
        Vertragsübersicht
        <small>Grüner Haken = synchronisiert</small>
      </div>
    </div>
  );
}

export function BildLizenz() {
  return (
    <div className="sk-lizenz">
      <div className="sk-liz-k ok">
        <b>Microsoft 365 Copilot</b>
        <small>Zusatzlizenz je Person</small>
        <span>✓ App-Hilfe und KI-Import</span>
      </div>
      <div className="sk-liz-k">
        <b>Copilot Chat (kostenlos)</b>
        <small>im Browser</small>
        <span>✗ reicht für die App nicht</span>
      </div>
    </div>
  );
}

export function BildKurzname({ name }: { name: string }) {
  return (
    <div className="ew-mini">
      <span className="avatar a4">{name.slice(0, 1).toUpperCase() || '?'}</span>
      <div>
        <b>{name || 'Ihr Kurzname'}</b>
        <small>bearbeitet gerade „Wohnen › Hausrat“</small>
      </div>
    </div>
  );
}
