[English](https://github.com/deasil-org/analytics-trend-integrations/blob/main/packages/web/README.md) · [Français](https://github.com/deasil-org/analytics-trend-integrations/blob/main/packages/web/README.fr.md) · [Español](https://github.com/deasil-org/analytics-trend-integrations/blob/main/packages/web/README.es.md) · [Português](https://github.com/deasil-org/analytics-trend-integrations/blob/main/packages/web/README.pt-BR.md) · **Deutsch**

# @analyticstrend/web

Produktanalyse für Websites. Keine Cookies, kein Fingerprinting, keine personenbezogenen Daten.

Leichtgewichtig: Das Script-Tag ist mit gzip komprimiert etwa 4 KB groß, `init` und `track`
bleiben unter 4 KB, wenn Ihr Bundler sie einbindet.

```bash
npm install @analyticstrend/web
```

```js
import { init } from "@analyticstrend/web";

const analytics = init({ writeKey: "wk_your_key_here" });

analytics.track("page_view");
```

`init` sendet Events, wenn die Seite verlassen wird, und früher, sobald genug warten. Was beim
Verlassen der Seite noch nicht gesendet ist, geht verloren: Die Warteschlange liegt im Speicher,
nie auf dem Gerät.

**Single-Page-Apps brauchen eine Zeile mehr.** `init` läuft einmal pro Laden eines Dokuments
und zählt für sich allein daher nur das erste Laden; clientseitige Navigation löst nichts aus.
Übergeben Sie `pageViews: "history"`, um sofort einen Seitenaufruf zu senden und bei jedem
Pfadwechsel einen weiteren, einschließlich der Navigation innerhalb der App und der Zurück- und
Vorwärts-Schaltflächen:

```js
const analytics = init({ writeKey: "wk_your_key_here", pageViews: "history" });
```

Nur der Pfad zählt: Ein neuer Query-String oder ein neues Fragment allein ist dieselbe Seite.
Sendet Ihre App bei jedem Routenwechsel bereits ihren eigenen `page_view`, wird ein Seitenaufruf
für die gerade gezählte Seite nicht erneut gesendet; mit dieser Option wird eine Seite also nicht
doppelt gezählt. Das Script-Tag zählt Seitenaufrufe standardmäßig auf diese Weise.

## Speicherung

Standardmäßig wird nichts auf dem Gerät des Besuchers gespeichert und keine ID gesendet.
AnalyticsTrend erkennt den Besucher einen Tag lang, über einen Hash, dessen Geheimnis nach dem
Ende des Tages gelöscht wird; Bindung sowie neue und wiederkehrende Besucher lassen ihn daher
aus. Um eine zufällige ID im Browser des Besuchers zu behalten, schalten Sie die Speicherung in
den Einstellungen des Projekts ein und übergeben Sie `storage: "on"`:

```js
const analytics = init({ writeKey: "wk_your_key_here", storage: "on" });
```

Am Script-Tag ist das `data-storage="on"`. Nur der genaue Wert `on` speichert eine ID; jeder
andere Wert speichert nichts. Die ID, `analyticstrend.anonymousId` im lokalen Speicher, ist das
Einzige, was gespeichert wird. Wo das Gesetz zuerst eine Einwilligung verlangt, übergeben Sie
`on` nur Besuchern, die zugestimmt haben. Wann Sie sie einschalten und was das von Ihnen
verlangt: https://analyticstrend.com/docs/de/guide/storage

**Geändert in 0.10.0:** Frühere Versionen haben immer eine ID gespeichert. Um eine zu behalten,
fügen Sie `storage: "on"` hinzu.

## Was erfasst wird

Ab 0.2.0 fügt das SDK einige eigene Eigenschaften hinzu, damit Traffic-Quellen und der Weg durch
die Seiten funktionieren, ohne dass Sie etwas verdrahten müssen:

| Eigenschaft | Woher sie kommt |
| --- | --- |
| `$referrer` | der Hostname der verweisenden Website, wenn es nicht Ihre eigene ist |
| `$utm_source`, `$utm_medium`, `$utm_campaign`, `$utm_content`, `$utm_term` | die Einstiegs-URL |
| `$ref` | der Parameter `ref` oder `source` |
| `$click_id` | der *Name* eines Parameters `gclid`, `msclkid` oder `fbclid`, nie sein Wert |
| `$path` | der aktuelle Pfad |
| `$from_path` | der vorherige Pfad, bei Seitenaufrufen |
| `$engaged_ms` | wie lange die Seite sichtbar war, nur bei `page_engagement` (ab 0.6.0) |

Nur diese Parameternamen werden gelesen. Der Rest des Query-Strings wird nie angesehen. Das ist
wichtig, weil Query-Strings regelmäßig E-Mail-Adressen und Einmal-Tokens enthalten.

Ab 0.6.0 sendet es außerdem ein `page_engagement`-Ereignis, wenn die Seite ausgeblendet oder
geschlossen wird und wenn eine Single-Page-App zu einem anderen Pfad wechselt, mit der Angabe, wie
lange die Seite sichtbar war: nie unter einer Sekunde, höchstens 30 Minuten in einem Ereignis.
Daraus werden Besuchsdauer und Absprungrate berechnet. Das ist eine neue Art der Erfassung, die
standardmäßig aktiv ist; prüfen Sie also, ob Ihre Datenschutzhinweise abdecken, wie lange Seiten
angesehen werden. `init({ engagement: false })` oder `data-engagement="false"` am Script-Tag
schaltet nur das ab.

So schalten Sie alles ab:

```js
const analytics = init({ writeKey: "wk_your_key_here", autoCapture: false });
```

## Das Script-Tag ohne Attribute

Ab 0.8.0 liest das Script-Tag (`dist/script.js`) seine Optionen auch aus
`window.analyticsTrendConfig`, für eine Installation, die am Tag keine Attribute setzen kann, wie
Google Tag Manager. Die Schlüssel sind die Attribute des Tags in camelCase, mit denselben
Textwerten, und ein Attribut am Tag hat Vorrang vor demselben Schlüssel hier.

```html
<script>
  window.analyticsTrendConfig = { writeKey: "wk_your_key_here", outboundLinks: "true" };
  window.analyticsTrendQueue = window.analyticsTrendQueue || [];
  window.analyticsTrendQueue.push(["signup", { plan: "pro" }]);
</script>
```

Ereignisse, die vor dem Laden des Scripts in `window.analyticsTrendQueue` gelegt werden, werden
gesendet, sobald es startet, und ein späteres `push` wird sofort gesendet. Eine zweite Kopie des
Scripts mit demselben Schreibschlüssel startet nichts, sodass eine Seite mit dem Tag zweimal nicht doppelt
gezählt wird.

## Automatisierte Browser

Ein Browser, der per Automatisierung gesteuert wird, etwa mit Puppeteer, Playwright oder
Selenium, sendet nichts und speichert nichts: Dort ist `navigator.webdriver` true, und ein
solcher Browser ist weit öfter ein Crawler als ein Mensch. Das Kennzeichen wird im Browser gelesen
und nie gesendet. Wenn Ihre eigenen End-to-End-Tests die Ereignisse prüfen, die Ihre Website
sendet, zählen Sie sie trotzdem:

```js
const analytics = init({ writeKey: "wk_your_key_here", countAutomatedBrowsers: true });
```

Am Script-Tag ist das `data-count-automated="true"`.

Vollständige Dokumentation: <https://analyticstrend.com/docs/de/>
