<!-- translation-of: docs/Privacy.md source-hash: 522da850ce7e15ac -->
# Datenschutz

<!-- languages -->
[English](../../Privacy.md) · [العربية](../ar/Privacy.md) · **Deutsch** · [Español](../es/Privacy.md) · [Français](../fr/Privacy.md) · [Bahasa Indonesia](../id/Privacy.md) · [日本語](../ja/Privacy.md) · [한국어](../ko/Privacy.md) · [Português (Brasil)](../pt-BR/Privacy.md) · [中文（简体）](../zh/Privacy.md)
<!-- /languages -->

ForkBuild hat keine Konten und verfolgt Sie nicht. Es speichert Ihre
Arbeit in Ihrem eigenen Browser und spricht nur für die Funktionen mit
anderen Computern, die das brauchen, dazu eine anonyme Besucherzählung,
einmal am Tag, wenn ein Link zum Teilen benutzt wird und wenn es installiert wird, damit seine
Entwickler ungefähr wissen, wie viele Menschen es nutzen und Bauwerke teilen
(siehe „Besucherzählung“ unten, auch dazu, wie Sie sie abschalten). Diese Seite listet auf, was es speichert, und jeden Server,
den es kontaktieren kann, und wann.

## Was auf Ihrem Gerät bleibt

Alles Folgende liegt im Speicher dieses Browsers (der IndexedDB-Datenbank
`forkbuild`; Browser ohne IndexedDB nutzen `localStorage`, unter Schlüsseln,
die mit `forkbuild:` beginnen) und verlässt das Gerät nie, es sei denn, Sie
veröffentlichen, exportieren oder senden es:

- Ihre Bauwerke, Kopien ungespeicherter Änderungen zur
  Absturzwiederherstellung und gespeicherte Strukturen;
- Ihre Identitäten: jeweils der öffentliche Schlüssel und der private
  Schlüssel, mit Ihrer Passphrase verschlüsselt, sofern Sie sie nicht ohne
  Passphrase erstellt haben;
- der Trägerschlüssel, mit dem Ihre Bauwerke an alle gesendet werden (ein Nostr-Schlüssel, erstellt, wenn Sie unter **Wer kann es finden?** zum ersten Mal **Alle** wählen). Er ist nicht Ihre Identität und signiert nichts von Ihnen: Wer ihn hätte, könnte nur Notizen senden, die jeder Leser mit der eigenen Signatur Ihrer Identität prüft;
- Ihre Antwort auf **Wer kann es finden?**;
- eine Identität, die beim ersten Veröffentlichen oder Spazieren nur mit
  einem Namen erstellt wurde, hat keine Passphrase, bis Sie unter
  **Meine Identitäten** eine hinzufügen; bis dahin könnte alles, was den
  Speicher dieser Website lesen kann, als sie signieren;
- bekannte Peers, Freunde, die Personen, denen Sie folgen, Blockierungen,
  Chatverläufe und vorgemerkte Nachrichten (niemand erfährt, dass Sie ihm
  folgen, und nichts über ein Folgen wird je gesendet);
- Ihr Avatarprofil (wenn Sie die Weltansicht durchstreifen, bevor Sie einen
  Namen wählen, sind Sie ein Gast: Dieser Avatar wird nirgends gespeichert,
  auch hier nicht, und nie an jemanden gesendet), Einstellungen (darunter, ob die Weltansicht Ton
  abspielt, wie laut, ob in 3D oder Stereo und ob mit oder ohne Musik, ob die Weltansicht ihre
  erweiterten Werkzeuge zeigt, ob dort immer Tag ist, ob Sonne und Mond dort Schatten werfen, wohin Veröffentlichen Ihre Bauwerke sendet, die von Ihnen gewählte
  Sprache und ob das Aussehen hell oder dunkel ist oder dem Gerät folgt; haben Sie keine gewählt, liest ForkBuild die bevorzugten Sprachen
  des Browsers auf dem Gerät und sendet sie nirgendwohin) sowie Benutzername
  und Zugangsdaten eines TURN-Servers, falls Sie sie unter
  **Netzwerkeinstellungen** eingeben;
- ob dieser Browser an der täglichen Besucherzählung teilnimmt, und an
  welchem Tag zuletzt;
- Veröffentlichungen anderer Leute, die dieses Gerät gefunden und geprüft
  hat, von Peers, aus Links, aus der Weltansicht oder aus der Suche von
  Entdecken in den Netzwerken, und bei den in den Netzwerken gefundenen,
  wo der signierte Eintrag jeder einzelnen gelesen wurde;
- die IDs der Veröffentlichungen, die Sie auf diesem Gerät zurückgezogen
  haben, damit die Suche von Entdecken in den Netzwerken Kopien, die Sie
  früher verteilt haben, nicht wieder auflistet.
- an welche Netzwerke dieses Gerät jeden Ihrer Kommentare gesendet hat, und
  wann, damit jeder Kommentar zeigen kann, wohin er ging.
- jeder Herz-Eintrag, den dieses Gerät erstellt oder angenommen hat, das für
  Herzen gewählte Netzwerk, an welche Netzwerke jedes Ihrer eigenen Herzen
  gesendet wurde (mit dem Nostr-Ereignis, damit das Zurücknehmen die Relays
  bitten kann, es zu löschen) und ob die Erklärung zum ersten Herz gezeigt
  wurde.
- für jede Woche der Bau-Challenge, die Sie öffnen, die IDs der in den
  Netzwerken gefundenen Beiträge, damit ihre Seite sie vor der Suche wieder
  anzeigt.
- welche Bauwerke dieses Gerät als Bau-Notizen auf den Nostr-Relays weiß
  (Ihre eigenen, sobald ein Relay die Notiz angenommen hat, und die anderer,
  die es aus einer geöffnet hat), damit sie per kurzem Link geteilt werden
  können.
- für jeden Bau, den Sie mit **Hier bauen** begonnen haben, die Welt und die
  gewählte Stelle, damit er beim Veröffentlichen dort steht.
- wann dieses Gerät jedes veröffentlichte Bauwerk zuerst gesehen hat (seine
  ID und die Zeit, höchstens 5000), damit ein vor einem anderen datiertes
  Bauwerk von einem unterschieden werden kann, das zuerst hier war
  (**Ähnliche Bauwerke, die früher veröffentlicht wurden** und der 🔔-Eintrag **… hat
  ein Bauwerk veröffentlicht, das vor Ihrem datiert ist und ihm ähnelt**).
- woraus jedes veröffentlichte Bauwerk auf diesem Gerät besteht, nur als
  Anzahlen (wie viele Steine und wie viele von jeder Art, nach seinem
  Inhalts-Hash, höchstens 2000), damit die Bauwerke, die Ihren am ehesten
  ähneln, zuerst verglichen werden, wie alt sie auch sind.
- die IDs und Inhalts-Hashes der Bauwerke anderer, deren Bytes dieses Gerät
  noch nicht erreicht haben, und seit wann (höchstens 500, jedes 30 Tage
  lang), damit jedes noch mit Ihren eigenen Bauwerken verglichen werden kann,
  wenn seine Bytes ankommen, auch nachdem ForkBuild geschlossen wurde (der
  🔔-Eintrag **… hat ein Bauwerk veröffentlicht, das Ihrem ähnelt**).
- für jedes Bauwerk, das mit einer vorgefertigten Struktur oder als Kopie
  eines Bauwerks begann, und für jede eingesetzte vorgefertigte Struktur,
  welche Steine es waren und wo sie standen, damit das Veröffentlichen die
  von Ihnen gesetzten Steine von den Startsteinen unterscheiden kann
  (gezählt wird nur der Bereich, in den sie fallen).
- für jede Identität die Bauwerke, auf denen ein Freund sie genannt hat,
  während Sie sie gemeinsam gebaut haben (**Mit mir bauen**): den Titel
  jedes Bauwerks, Namen und Identität seines Autors und wann, für **Bauten,
  an denen Sie mitgebaut haben** in Meine Welten und auf Ihrer eigenen
  Erbauerseite. Diese Liste wird unter der Identität aufbewahrt, die Ihre
  Geräte gemeinsam haben, und solange ein anderes Gerät von Ihnen verbunden
  ist (ein berechtigtes Gerät derselben Identität), geben die beiden
  einander ihre Listen; sie gelangt nie auf das Gerät eines anderen. Ihre
  Stempel auf der Startseite werden aus dem hier
  Aufgeführten ermittelt und nicht gespeichert.

Das Löschen der Daten dieser Website im Browser löscht all das, und es gibt
keine andere Kopie und keinen Weg, sie wiederherzustellen. Sichern Sie es
vorher mit **Ihre Daten → In eine Datei sichern**: Die Datei enthält alles
oben Genannte außer der Angabe, welchen Namen Sie verwendet haben, ist mit
einer von Ihnen gewählten Passphrase verschlüsselt und bleibt, wo Sie sie
ablegen. ForkBuild lädt sie nie hoch. **Sicherung teilen** übergibt die
Datei an die App, die Sie auf Ihrem Gerät auswählen. Wenn Sie einen
Sicherungsordner wählen, behält der Browser die Berechtigung von ForkBuild
dafür, und ForkBuild bewahrt den Ordner und, wenn Sie es wünschen, einen
aus Ihrer Sicherungs-Passphrase abgeleiteten Schlüssel, der Sicherungen nur
erstellen (nie öffnen) kann, in einer separaten IndexedDB-Datenbank
`forkbuild-backup` auf; wann und wohin Sie zuletzt gesichert haben, wird mit
den übrigen Daten aufbewahrt, aber nicht in Sicherungen aufgenommen.

Auf der offiziellen Seite behält der Browser über den Service Worker der
Seite außerdem die eigenen Dateien von ForkBuild (Code, Stylesheet, Symbole
und die Sprache, die Sie nutzen), damit ForkBuild ohne Verbindung öffnet und
sich als App installieren lässt. Es sind für alle dieselben Dateien, und
nichts von Ihnen steckt darin. Ob Benachrichtigungen auf diesem Gerät
eingeschaltet sind, wird mit Ihren Einstellungen gespeichert (siehe
„Benachrichtigungen auf diesem Gerät“ unten).

## Was andere sehen können

- **Alles, was Sie veröffentlichen**, ist öffentlich: sein Inhalt, Titel,
  Beschreibung und Lizenz sowie der öffentliche Schlüssel Ihrer Identität,
  die es signiert. Sobald andere eine Kopie haben, können Sie sie nicht
  zurücknehmen. Wenn Sie es über Nostr oder Arweave verteilen, nennt seine Ankündigung
  auch seine Tags (als `forkbuild-tag:<tag>`), sodass jeder die Bauwerke mit
  einem Tag finden kann, etwa die Beiträge zur Challenge einer Woche.
  Sobald Sie wählen, wohin Ihre Bauwerke gehen, sendet jedes Veröffentlichen das Bauwerk auch dorthin; bis dahin sendet Veröffentlichen nichts.
- **Wer kann es finden?** wird vor Ihrer ersten Veröffentlichung gefragt. Mit **Alle** wird jedes signierte Bauwerk, das Sie veröffentlichen, zusätzlich vollständig als Bauwerk-Notiz (docs/Protocol.md, „Build notes“, Englisch) an die öffentlichen Nostr-Relays unter **Netzwerkeinstellungen** gesendet, mit seinen Tags und seinem Platz in der Welt, damit alle, die ForkBuild nutzen, es unter „Entdecken“, in der Challenge und in der Welt finden. Die Notiz ist mit dem Trägerschlüssel dieses Geräts signiert, nicht mit Ihrer Identität. Relays behalten, was ihnen gesendet wird; eine Notiz lässt sich nicht zurückholen. Mit **Nur wer den Link von mir bekommt** wird nichts gesendet, und das Bauwerk reist nur in seinem Link. Die Wahl wird auf diesem Gerät gespeichert und lässt sich in der Meldung nach dem Veröffentlichen ändern.
- **Herzen, die Sie geben**, sind öffentlich: Jedes sagt, dass Ihrer Identität
  dieses Bauwerk gefällt oder nicht mehr gefällt, unter dem Namen, mit dem Sie
  angemeldet sind, signiert mit dem Schlüssel Ihrer Identität. Es geht an
  verbundene Peers und an das für Herzen gewählte Netzwerk (Nostr, solange Sie
  nichts ändern), wo jeder es lesen kann, und als Benachrichtigung an den
  Erbauer. Ein Herz zurückzunehmen sendet einen neueren Eintrag; der frühere
  kann bleiben, wohin er gesendet wurde, und auf Nostr ist eine
  Löschanfrage nur eine Bitte.
- **Ihre Uhrzeit, an verbundene Peers.** Solange Sie verbunden sind, sagen
  sich Ihr Gerät und jeder verbundene Peer gegenseitig, was ihre Uhren zeigen
  (einige Male beim Verbinden, danach einmal pro Minute), damit Tiere und
  Bewohner auf allen Bildschirmen an derselben Stelle stehen. Gesendet wird nur
  die Uhrzeit.
- **Peers, mit denen Sie sich verbinden**, erfahren den öffentlichen
  Schlüssel Ihrer Identität und Ihre IP-Adresse (eine direkte Verbindung
  braucht sie; ein TURN-Relay verbirgt sie vor dem Peer, aber nicht vor dem
  Relay). Verbundene Peers können Ihren Avatar und Ihre Anwesenheit gemäß
  deren Sichtbarkeitseinstellung sehen, einschließlich des Fahrzeugs, auf
  dem Sie fahren (Art und ID, nur gesendet, solange die Anwesenheit gesendet
  würde; wo Sie ein Fahrzeug abgestellt haben, wird nie gesendet), und Ihre
  Freunde können Ihnen Nachrichten schicken. Sie erhalten außerdem die
  Ankündigungen von Snapshots und Ortsnamen, die Ihr Gerät entdeckt hat,
  und erfahren so, in welchen Regionen der Welt Sie nach Ortsnamen gesucht
  haben (docs/AnnouncementIndex.md).
- **Peers, bei Welten, die Sie teilen.** **Mit Peers teilen** unter
  Entdecken bietet eine Ihrer veröffentlichten Welten allen an, mit denen
  Sie jetzt verbunden sind, und allen, die sich später verbinden,
  einschließlich Fremder aus einer Lobby: Sie erhalten ihren Eintrag und
  können die Welt selbst von Ihrem Gerät abrufen, solange Sie verbunden
  sind. Die Geräte Ihrer Freunde und bekannten Peers rufen sie von selbst
  ab, alle anderen nur, wenn sie auf **Abrufen** klicken. Eine Welt, die Sie
  nur **veröffentlichen**, wird nie an jemanden gesendet.
- **Freunde, mit denen Sie spazieren.** Wer einen Link **Mit mir hier
  spazieren** öffnet, den Sie erstellt haben, solange er funktioniert,
  erhält die Welt, in der Sie sind (ihre signierte Veröffentlichung und ihr
  Bauwerk, wie ein geteilter Link sie trägt) und Ihren Anzeigenamen, und
  verbindet sich mit Ihnen als gewöhnlicher verbundener Peer: Er erfährt
  Ihre IP-Adresse und sieht Ihren Avatar und Ihre Präsenz so, wie Ihre
  Sichtbarkeitseinstellungen es erlauben. Sie erfahren seine auf dieselbe
  Weise, und den Namen, unter dem er spaziert.
- **Was Sie in der Weltansicht sagen.** Eine Zeile, die Sie mit **Sagen**
  sagen, wird mit dem Schlüssel Ihrer Identität signiert und an die
  verbundenen Peers geschickt, die Ihren Avatar sehen dürfen, so wie Ihre
  **Sichtbarkeit der Anwesenheit** es zulässt; ist sie verborgen, bleibt die
  Zeile auf Ihrem Bildschirm. Sie wird einige Sekunden lang gezeigt und eine
  Minute lang in deren Verlauf behalten, und nichts speichert sie, sodass
  niemand, der später dazukommt, sie je sieht.
- **Freunde, mit denen Sie bauen.** Wer einen Link **Mit mir bauen** öffnet,
  den Sie erstellt haben, solange er funktioniert, verbindet sich auf
  dieselbe Weise mit Ihnen und erhält Ihren Anzeigenamen, den Titel des
  Bauwerks und, sobald sein Editor danach fragt, das Bauwerk selbst, dann
  jede Änderung, die einer von Ihnen beiden daran vornimmt, wohin Ihr Zeiger
  zeigt und was Sie ausgewählt haben, solange Sie gemeinsam bauen. Er behält
  seine Kopie. Sie erfahren auf dieselbe Weise seine IP-Adresse, den Namen,
  unter dem er baut, und wohin er zeigt. Jeder Freund, dessen Änderung Ihr
  Bauwerk übernimmt, wird darauf genannt, mit dem Namen, unter dem er gebaut
  hat, und dem öffentlichen Schlüssel seiner Identität, und wenn Sie es
  veröffentlichen, ist diese Nennung Teil seiner signierten
  Veröffentlichung, die jeder lesen kann, der das Bauwerk sieht (die Seite,
  die ein Link **Mit mir bauen** öffnet, sagt das, bevor er beitritt).
  Solange Sie gemeinsam bauen, folgt die Kopie jedes Beteiligten dieser
  Liste, sodass jeder Freund sieht, wer sonst noch genannt ist.
- **Jeder, solange Sie in einer öffentlichen Lobby sind.** Wenn Sie der
  öffentlichen Lobby (**Peers**) oder der Lobby einer Welt (**Lobby** in der
  Weltansicht) beitreten, werden der öffentliche Schlüssel Ihrer Identität
  und der von Ihnen gewählte Anzeigename für jeden aufgeführt, der diese
  Lobby öffnet. Die Lobby einer Welt verrät außerdem, welche Welt Sie
  geöffnet haben. Ihr Eintrag besteht, bis Sie die Lobby verlassen, die App
  schließen (dann bis zu 10 Minuten) oder die Karte abläuft. Er enthält
  keine Netzwerkadresse, aber jeder in der Lobby kann sich mit Ihnen
  verbinden, und ein Fremder, der sich verbindet, ist ein gewöhnlicher
  verbundener Peer: Er erfährt Ihre IP-Adresse, sieht Ihren Avatar und Ihre
  Anwesenheit, wie es Ihre Sichtbarkeitseinstellungen erlauben, und
  **tauscht Ankündigungen von Snapshots und Ortsnamen sowie Metadaten von
  Veröffentlichungen mit Ihnen aus, genau wie jeder verbundene Peer**, bevor
  Sie sich ihn merken oder sich mit ihm befreunden. Chat und Sprache
  erfordern weiterhin eine gegenseitige Freundschaft. **Blockieren** in der
  Lobby blendet jemanden in Ihren Lobby-Listen aus und blockiert ihn wie auf
  der Seite Peers (Anwesenheit, Profil, Chat und Freundschaftsanfragen).

## Besucherzählung

Einmal am Tag, wenn ForkBuild an diesem Kalendertag zum ersten Mal auf
diesem Gerät geöffnet wird, lädt die offizielle Website
(`https://bowo-prasetyo.github.io/forkbuild/`) ein winziges Bild von
GoatCounter (`forkbuild.goatcounter.com`), einem Zähler, der keine Cookies
setzt. Mehr sendet sie nicht:

- **Was GoatCounter erhält:** Ihre IP-Adresse und den User-Agent Ihres
  Browsers, wie bei jeder Webanfrage, dazu einen festen Pfad (`/`) und eine
  Zufallszahl, die verhindert, dass das Bild zwischengespeichert wird. Keine
  Seite, kein Bauwerk, keine Welt, keine Identität, kein Referrer und
  nichts, was ForkBuild speichert, ist enthalten; GoatCounter erfährt also
  nicht, was Sie in der App tun, nicht einmal, welche Seite Sie geöffnet
  haben.
- **Was es behält:** nur Summen: Besucher pro Stunde und pro Tag und aus
  welchen Browsern, Systemen, Ländern und Sprachen sie kamen, jeweils
  getrennt gezählt, sodass sie sich nicht miteinander verknüpfen lassen.
  Laut seiner Datenschutzerklärung
  (<https://www.goatcounter.com/help/privacy>) speichert es nie IP-Adressen
  oder den vollständigen User-Agent: Es hält sie bis zu 8 Stunden im
  Arbeitsspeicher, nur um einen wiederholten Besuch zu erkennen, ohne
  Cookies.
- **Die Summen kann jeder sehen**, im öffentlichen Dashboard unter
  <https://forkbuild.goatcounter.com/>.

Derselbe Zähler erfährt außerdem von diesen Momenten beim Teilen eines
Bauwerks, jeweils als eine weitere Bildanfrage derselben Art, unter einem
eigenen festen Pfad:

- `/e/share-link`: ein Link zu einem Bauwerk wurde mit **Link kopieren**
  oder **Teilen …** kopiert oder geteilt;
- `/e/share-link-short`: dieser Link war ein kurzer (`/n/…`), zusätzlich
  zu `/e/share-link` gezählt, nie stattdessen;
- `/e/opened-shared-link`: ein geteilter Link hat ein Bauwerk geöffnet;
- `/e/remix-from-link`: ein über einen geteilten Link geöffnetes Bauwerk
  wurde in den Editor kopiert (höchstens einmal pro Bauwerk, solange die
  App geöffnet ist).

Ebenso erfährt er, wenn ForkBuild als App installiert wird
(`/e/installed`).

Ebenso erfährt er von Bauwerken, die in Seiten anderer Websites eingebettet
sind (siehe „Server, die ForkBuild kontaktiert“ unten):

- `/e/embed-code`: der Einbettungscode eines Bauwerks wurde mit
  **Einbetten → Code zum Einbetten kopieren** kopiert;
- `/e/embed-view`: ein eingebettetes Bauwerk wurde auf einer Seite gezeigt;
- `/e/embed-open`: ein eingebettetes Bauwerk wurde von dieser Seite aus in
  ForkBuild geöffnet.

Und wenn jemand bei der wöchentlichen Bau-Challenge mitmacht (**Mitmachen**
oder die Challenge unter **Neu** im Editor): `/e/challenge-join`; und wenn jemand den
Challenge-Platz einer Woche in der Weltansicht öffnet: `/e/plaza-visit`. Und jedes Mal, wenn sich die Weltansicht öffnet: `/e/world-visit`; und einmal pro Besuch, wenn dort das Bauwerk eines anderen in Sicht steht (eines, das dieses Gerät nicht veröffentlicht hat und nicht bearbeiten kann; die fertigen Bauwerke rund um den Platz zählen nicht): `/e/world-neighbour`. Und höchstens einmal pro Öffnen von ForkBuild, wenn jemand ohne Namen dort als Gast spazieren geht: `/e/guest-walk`; nichts darüber, wo er gegangen ist, wird gesendet. Und höchstens einmal pro Öffnen von ForkBuild, wenn sich der Editor öffnet: `/e/editor-open`; wenn sich darin ein fertiges Bauwerk als Ihre eigene Kopie über einen Link auf **Start** oder einer Challenge-Seite öffnet: `/e/starter-open`; und wenn Sie dort eine erste Änderung vornehmen: `/e/editor-edit`; und wenn Sie auf **Start** unter **Willkommen zurück** auf **Weiterbauen** klicken, um zu Ihrem letzten Bau zurückzukehren: `/e/keep-building`. Und höchstens einmal pro Öffnen von ForkBuild, wenn Sie auf **Veröffentlichen** klicken (in der Werkzeugleiste oder auf der Karte eines fertigen Bauwerks), ob danach etwas veröffentlicht wird oder nicht: `/e/publish-start`. Und höchstens einmal pro Öffnen von ForkBuild, wenn Sie einen Schritt des Hauses von **Jetzt ausprobieren** erledigen: das Dach (`/e/job-roof`), der Schornstein (`/e/job-chimney`), der Weg (`/e/job-path`) und der Garten (`/e/job-garden`); wenn die Karte erscheint, die sagt, dass der Bau Ihnen gehört, mit ihrem Knopf **Veröffentlichen**, nach dem letzten Schritt des Hauses oder Ihrem ersten eigenen Stein in einem anderen fertigen Bauwerk (`/e/job-publish-card`); und wenn Sie diese Karte mit **Weiterbauen** schließen (`/e/job-card-hidden`). Keine davon sagt, welches Bauwerk es war oder was geändert wurde. Und höchstens einmal pro Öffnen von ForkBuild, wenn jemand eines der Nebensysteme nutzt: schwimmt (`/e/swam`), ein Tier fängt (`/e/animal-caught`), ein Bauwerk mit einem schmückt (`/e/animal-decorated`), etwas trägt, ein Tier oder ein verstautes Fahrzeug (`/e/inventory-used`), eine Chat-Nachricht sendet (`/e/chat-sent`), einen Sprachanruf tätigt oder annimmt (`/e/voice-call`) oder einer öffentlichen Lobby beitritt (`/e/lobby-joined`). Keine davon sagt, was gefangen, gesagt, angerufen oder betreten wurde. Und wenn jemand in der Weltansicht einen Link **Mit mir hier spazieren** erstellt: `/e/walk-link`; und wenn ein Freund über einen solchen ankommt: `/e/walk-joined`. Und wenn jemand im Editor einen Link **Mit mir bauen** erstellt: `/e/build-link`; und wenn ein Freund über einen solchen beitritt: `/e/build-joined`; und wenn zum ersten Mal ein Bauwerk veröffentlicht wird, das Freunde nennt, die es gemeinsam gebaut haben: `/e/publish-together`. Und bei jeder Veröffentlichung eines Bauwerks: `/e/publish-found`, wenn es an alle gesendet wurde, oder `/e/publish-link-only`, wenn es bei seinem Link blieb. Und einmal pro Bauwerk, wenn ein Bauwerk für alle kein Relay erreicht hat und es deshalb noch niemand sonst finden kann: `/e/publish-find-failed`.

Und wenn ein Bauwerk zum ersten Mal aus diesem Browser veröffentlicht wird
(spätere Veröffentlichungen desselben Bauwerks senden nichts):

- seine Größe, als einer von fünf Bereichen direkt gesetzter Steine, ohne
  Strukturen: `/e/publish-bricks-0`, `/e/publish-bricks-1` (1 bis 9),
  `/e/publish-bricks-10` (10 bis 49), `/e/publish-bricks-50` (50 bis 199) oder
  `/e/publish-bricks-200` (200 oder mehr). Nie die genaue Zahl;
- dieselben fünf Bereiche für die Steine, die sein Erbauer gesetzt oder
  verändert hat, ohne die vorgefertigten, mit denen es begann oder die
  eingesetzt wurden: `/e/publish-placed-0` bis `/e/publish-placed-200`;
- `/e/second-build`, wenn es das zweite aus diesem Browser veröffentlichte
  Bauwerk ist, was nur einmal vorkommt;
- `/e/remix-published`, wenn es eine Kopie eines Bauwerks ist, das dieser
  Browser nicht veröffentlicht hat.

Das wird aus den Bauwerken ermittelt, die dieser Browser veröffentlicht hat
und ohnehin aufbewahrt (siehe „Was auf Ihrem Gerät bleibt“); für die gesetzten Steine kommt eine Notiz der Steine hinzu, mit denen jedes Bauwerk begann, die daneben auf diesem Gerät bleibt und nirgendwohin gesendet wird.

Und wenn ForkBuild über einen Link aus einem seiner eigenen Launch-Posts
geöffnet wird, der auf `?ref=` und den Namen des Orts endet, an dem er
erschien (`hn`, `producthunt`, `reddit`, `itch`, `nostr`, `steem`, `blurt`, `edu`, `gamejolt`, `indiedb`, `youtube`, `bilibili`, `zhihu`, `qiita`, `note`, `x`, `facebook` oder `github`; jeder andere Wert wird ignoriert): `/r/` und
dieser Name, etwa `/r/hn`, einmal. Die App nimmt `ref` danach aus der
Adresse, sodass ein Neuladen oder Weitergeben der Adresse es nicht noch
einmal sendet. Das zeigt, welche Posts Menschen gebracht haben, und nichts
darüber, wer sie sind oder was sie getan haben.

Jede sendet nur ihren Pfad und die Zufallszahl, nie den Link, das Bauwerk,
seinen Titel oder wer es gemacht hat. Welche Bauwerke über einen Link
geöffnet wurden, steht nur im Arbeitsspeicher der geöffneten Seite und ist
vergessen, sobald sie geschlossen wird.

Keine davon wird je gesendet:

- wenn Ihr Browser Global Privacy Control oder Do Not Track sendet;
- wenn Sie **Ihre Daten → Tägliche Besucherzählung → Diesen Browser
  mitzählen** abschalten (die Wahl bleibt nur in diesem Browser);
- von einer Kopie von ForkBuild, die anderswo als auf der offiziellen
  Website bereitgestellt wird, auch nicht von `localhost`.

Ein eingebettetes Bauwerk kann die Wahl **Diesen Browser mitzählen** nicht
lesen: Es öffnet keinen Speicher, und Browser halten den Speicher einer
Website innerhalb der Seiten anderer Websites ohnehin getrennt. Deshalb
folgen `/e/embed-view` und `/e/embed-open` nur den anderen beiden Regeln:
nie mit Global Privacy Control oder Do Not Track, und nur von der
offiziellen Website.

Der Code steht in `core/app/VisitorCount.js`,
`core/app/LaunchChannel.js`, `application/settings/CountDailyVisit.js`,
`application/settings/CountLaunchChannel.js`,
`application/settings/FunnelEventCounter.js`, `ui/counterHit.js`,
`ui/start.js` und `ui/embed/embedBoot.js`.

## Server, die ForkBuild kontaktiert

Jedes Skript, jeder Stil und jede Schrift stammt von der Website, von der
die App ausgeliefert wird (siehe
[docs/Deployment.md](../../Deployment.md) (Englisch)). Eines beginnt von
selbst: etwa 10 Sekunden nach dem Öffnen der App und danach alle paar
Minuten, solange ihr Tab sichtbar ist, liest sie neue Ankündigungen von den
Nostr-Relays, dem Arweave-Gateway sowie den Steem- und Blurt-Knoten, die unter
**Netzwerkeinstellungen** konfiguriert sind (docs/AnnouncementIndex.md). Sie
liest nur Ankündigungen (kleine Verweise und signierte Ansprüche), nie
Inhalte, und veröffentlicht nichts. Bauwerk-Notizen, die ganze Bauwerke
tragen, werden nur gelesen, wenn Sie „Entdecken“, eine Autorenseite, die
Challenge oder ihren Platz öffnen (siehe die Tabelle). Alles andere geschieht nur, wenn Sie die
jeweilige Funktion nutzen, und jeder Server lässt sich unter
**Netzwerkeinstellungen** ändern. Jeder Server sieht Ihre IP-Adresse und
was Sie bei ihm anfragen.

Die Sprachsteuerung lädt, sobald Sie sie im Editor oder in der Weltansicht einschalten, außerdem
einmalig ihr Sprachmodell von Hugging Face und ihre Sprach-Laufzeit
(WebAssembly) von jsDelivr; beide werden abgelehnt, wenn sie nicht genau
die Dateien sind, die ForkBuild erwartet (der SHA-256 der Laufzeit und jeder
Datei des Modells, in einer festen Version des Modells, steht fest in der App).
Was Sie sagen, wird auf Ihrem Gerät aufgenommen und erkannt und nie
gesendet.

| Wann | Server (Standard) | Was er erhält |
| --- | --- | --- |
| Sie schalten im Editor oder in der Weltansicht die Sprachsteuerung ein (einmalig, und erneut nur, nachdem Sie ihre Dateien entfernt haben) | Hugging Face (`huggingface.co` und seine Dateiserver), jsDelivr (`cdn.jsdelivr.net`) | Anfragen nach den Dateien des Sprachmodells (`onnx-community/whisper-base`, eine feste Version) und der WebAssembly-Datei der Sprach-Laufzeit (`onnxruntime-web`, eine feste Version); nie etwas, das Sie sagen |
| Die App öffnet sich auf der offiziellen Website, höchstens einmal am Tag (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | eine Bildanfrage mit festem Pfad, ohne Referrer und ohne Cookie |
| Sie kopieren oder teilen auf der offiziellen Website einen Link zu einem Bauwerk, öffnen einen geteilten Link oder kopieren ein darüber geöffnetes Bauwerk in den Editor (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | eine Bildanfrage mit festem Pfad, der nennt, welcher der drei Momente es war, ohne Referrer und ohne Cookie |
| Sie installieren ForkBuild von der offiziellen Seite (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | eine Bildanfrage mit dem festen Pfad `/e/installed`, ohne Referrer und ohne Cookie |
| Auf der offiziellen Website kopieren Sie den Einbettungscode eines Bauwerks, oder ein eingebettetes Bauwerk wird gezeigt oder in ForkBuild geöffnet (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | eine Bildanfrage mit einem festen Pfad, der nennt, welcher der drei Fälle es war, ohne Referrer und ohne Cookie |
| Auf der offiziellen Website machen Sie bei der wöchentlichen Bau-Challenge mit oder öffnen ihren Platz (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | eine Bildanfrage mit dem festen Pfad `/e/challenge-join` oder `/e/plaza-visit`, ohne Referrer und ohne Cookie |
| Auf der offiziellen Website öffnen Sie die Weltansicht, und dort steht das Bauwerk eines anderen in Sicht (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | eine Bildanfrage mit dem festen Pfad `/e/world-visit` und höchstens eine mit `/e/world-neighbour` pro Besuch, ohne Referrer und ohne Cookie |
| Auf der offiziellen Website gehen Sie in der Weltansicht spazieren, bevor Sie einen Namen wählen (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | höchstens eine Bildanfrage mit dem festen Pfad `/e/guest-walk` pro Öffnen von ForkBuild, ohne Referrer und ohne Cookie |
| Auf der offiziellen Website öffnen Sie den Editor, öffnen darin ein fertiges Bauwerk von **Start** oder einer Challenge oder nehmen dort eine Änderung vor (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | höchstens eine Bildanfrage pro Öffnen von ForkBuild für jeden Fall, mit seinem festen Pfad (`/e/editor-open`, `/e/starter-open`, `/e/editor-edit`, `/e/keep-building`, `/e/publish-start`, `/e/job-roof`, `/e/job-chimney`, `/e/job-path`, `/e/job-garden`, `/e/job-publish-card`, `/e/job-card-hidden`), ohne Referrer und ohne Cookie |
| Auf der offiziellen Website schwimmen Sie, fangen ein Tier, schmücken ein Bauwerk mit einem, tragen etwas, senden eine Chat-Nachricht, tätigen oder nehmen einen Sprachanruf an oder treten einer öffentlichen Lobby bei (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | höchstens eine Bildanfrage pro Seitenaufruf für jedes, mit seinem festen Pfad (`/e/swam`, `/e/animal-caught`, `/e/animal-decorated`, `/e/inventory-used`, `/e/chat-sent`, `/e/voice-call`, `/e/lobby-joined`), ohne Referrer und ohne Cookie |
| Auf der offiziellen Website erstellen Sie einen Link **Mit mir hier spazieren** oder kommen über einen an (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | eine Bildanfrage mit dem festen Pfad `/e/walk-link` oder `/e/walk-joined`, ohne Referrer und ohne Cookie |
| Auf der offiziellen Website erstellen Sie einen Link **Mit mir bauen** oder treten über einen bei (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | eine Bildanfrage mit dem festen Pfad `/e/build-link` oder `/e/build-joined` (und `/e/publish-together`, wenn ein gemeinsam gebautes Bauwerk zum ersten Mal veröffentlicht wird und sie nennt), ohne Referrer und ohne Cookie |
| Auf der offiziellen Website veröffentlichen Sie ein Bauwerk zum ersten Mal (siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | eine Bildanfrage mit einem festen Pfad, der den Bereich der Steinanzahl nennt, und eine weitere für ein zweites Bauwerk oder einen Remix, ohne Referrer und ohne Cookie |
| Sie öffnen die offizielle Website über den Link eines Launch-Posts (`?ref=…`, siehe „Besucherzählung“) | GoatCounter (`forkbuild.goatcounter.com`) | eine Bildanfrage mit dem festen Pfad `/r/<Kanal>`, ohne Referrer und ohne Cookie |
| Sie machen sich unter **Peers** auffindbar oder suchen jemanden | der Rendezvous-Server (`forkbuild-rendezvous.prazjp.workers.dev`) | den öffentlichen Schlüssel Ihrer Identität und ein Verbindungsangebot, höchstens 15 Minuten aufbewahrt; die Identität, die Sie suchen; wenn Sie sich mit jemandem verbinden, den Sie gefunden haben, Ihre Verbindungsantwort (sie listet Ihre Netzwerkadressen auf), die nur diese Person abholen kann |
| Sie treten einer öffentlichen Lobby bei oder sehen in eine hinein | derselbe Rendezvous-Server | Ihre signierte Lobby-Karte (öffentlicher Schlüssel, Anzeigename, welche Lobby), höchstens 15 Minuten aufbewahrt und erneuert, solange Sie bleiben; in welche Lobby Sie hineinsehen |
| Sie kopieren auf ein anderes Gerät (**Ihre Daten** → **Auf ein anderes Gerät kopieren**) oder öffnen dessen Link auf dem anderen Gerät | der Rendezvous-Server (`forkbuild-rendezvous.prazjp.workers.dev`) | ein nur für diesen Kopiervorgang erzeugter öffentlicher Schlüssel (nicht der Ihrer Identität) und ein Verbindungsangebot, höchstens 10 Minuten lang aufbewahrt; vom anderen Gerät dieser Schlüssel und seine Verbindungsantwort. Was kopiert wird, geht direkt zwischen den Geräten, verschlüsselt mit einem Schlüssel, den nur der Code enthält |
| Sie erstellen in der Weltansicht einen Link **Mit mir hier spazieren** oder öffnen einen | der Rendezvous-Server (`forkbuild-rendezvous.prazjp.workers.dev`) | einen öffentlichen Schlüssel nur für diesen Link (nicht den Ihrer Identität) und ein Verbindungsangebot, jeweils höchstens 10 Minuten aufbewahrt und neu angeboten, solange der Link funktioniert (höchstens 30 Minuten), und nach jedem ankommenden Freund; von einem Freund dieser Schlüssel und seine Verbindungsantwort. Die Welt, beide Namen und die Einladung, die Ihre beiden Peer-Sitzungen verbindet, gehen direkt zwischen Ihren Geräten |
| Sie erstellen im Editor einen Link **Mit mir bauen** oder öffnen einen | derselbe Rendezvous-Server | dasselbe wie bei **Mit mir hier spazieren**. Der Titel des Bauwerks, beide Namen, die Einladung, das Bauwerk und jede Änderung daran gehen direkt zwischen Ihren Geräten |
| Eine Peer-Verbindung beginnt | STUN-Server (`stun.l.google.com`) | nichts außer einer Anfrage nach Ihrer öffentlichen IP-Adresse |
| Sie beginnen eine Peer-Verbindung, wenn der Rendezvous-Server ein Relay anbietet | `/turn-credentials` des Rendezvous-Servers, dann sein TURN-Relay (Cloudflare) | eine Anfrage nach kurzlebigen Relay-Zugangsdaten, höchstens etwa einmal pro Stunde; weitergeleiteter Verkehr ist durch WebRTC Ende-zu-Ende-verschlüsselt |
| Die App ist geöffnet und ihr Tab sichtbar (Synchronisierung der Ankündigungen im Hintergrund) | Nostr-Relays (`relay.damus.io`), ein Arweave-Gateway (`arweave.net`), Steem-Knoten (`api.steemit.com`), Blurt-Knoten (`rpc.blurt.blog`) | Abfragen nach den Entdeckungs-Tags von ForkBuild: den gemeinsamen Tags für Snapshots und Kommentare sowie den Ortsnamen-Regionen und Kartenzellen, die Sie besucht haben |
| Sie öffnen „Entdecken“ oder eine Autorenseite | Nostr-Relays (`relay.damus.io`), ein Arweave-Gateway (`arweave.net`), Steem-Knoten (`api.steemit.com`), Blurt-Knoten (`rpc.blurt.blog`) | eine Abfrage nach dem gemeinsamen Veröffentlichungs-Tag (`forkbuild-publication`); dann eine Anfrage nach dem signierten Eintrag jeder neu angekündigten Veröffentlichung, höchstens 20 pro Besuch oder **Erneut prüfen** |
| Sie öffnen die Bau-Challenge einer Woche (**Challenge**) | Nostr-Relays (`relay.damus.io`), ein Arweave-Gateway (`arweave.net`), Steem-Knoten (`api.steemit.com`), Blurt-Knoten (`rpc.blurt.blog`) | eine Abfrage nach dem Tag dieser Woche (`forkbuild-tag:<tag>`); dann eine Anfrage nach dem signierten Datensatz jedes neu angekündigten Beitrags, höchstens 20 pro Besuch oder **Erneut prüfen** |
| Sie veröffentlichen ein Bauwerk, nachdem Sie unter **Wer kann es finden?** **Alle** gewählt haben | jedes Nostr-Relay unter **Netzwerkeinstellungen** (`relay.damus.io`, `nos.lol`, `relay.primal.net`, `forkbuild-rendezvous.prazjp.workers.dev/relay`) | eine Bauwerk-Notiz: das signierte Bauwerk selbst, seine Tags und die signierte Platzierung seines Herausgebers, signiert mit dem Trägerschlüssel dieses Geräts |
| Sie öffnen „Entdecken“, die Seite einer Person, die Challenge einer Woche oder ihren Platz | jedes Nostr-Relay unter **Netzwerkeinstellungen** | eine Abfrage nach Bauwerk-Notizen (`forkbuild-build` oder `forkbuild-tag:<tag>` der Woche); jede neue Notiz wird auf diesem Gerät geprüft und geöffnet, höchstens 40 pro Besuch |
| Sie verteilen oder entdecken Veröffentlichungen über Nostr | Nostr-Relays (`relay.damus.io`) | signierte Ankündigungen, die Sie veröffentlichen; Ihre Abfragen |
| Sie speichern oder holen Inhalte auf Arweave | ein Arweave-Gateway (`arweave.net`) | die Inhalte, die Sie veröffentlichen; was Sie abrufen |
| Sie holen Inhalte von IPFS | ein IPFS-Gateway (`ipfs.filebase.io`) oder Ihr eigener IPFS-Knoten (`127.0.0.1:5001`) | was Sie abrufen oder hinzufügen |
| Sie pinnen Inhalte bei einem entfernten Pinning-Dienst (*experimentell*) | der Dienst, den Sie eingeben | den Inhalt und das Token, das Sie eingeben und das nur aufbewahrt wird, bis Sie die Seite schließen oder neu laden (nie gespeichert); Adresse und Feldnamen des Dienstes werden auf diesem Gerät aufbewahrt, sobald Sie sie unter **Inhaltsanbieter** speichern |
| Sie speichern, kündigen an oder verankern auf Steem, oder entdecken Steem-Ankündigungen (*experimentell*) | Steem-API-Knoten (`api.steemit.com`, dann `api.justyy.com`, dann `steemd.steemworld.org`); das Signieren läuft über die Erweiterung Steem Keychain | Ihren Steem-Kontonamen; was Sie posten (Ankündigungen, gespeicherte Inhalte, Anker), ist dauerhaft öffentlich auf der Chain, und Bearbeitungen lassen die frühere Version in ihrem Verlauf |
| Sie speichern, kündigen an oder verankern auf Blurt, oder entdecken Blurt-Beiträge (*experimentell*) | Blurt-API-Knoten (`rpc.blurt.blog`, dann `rpc.beblurt.com`, dann `rpc.drakernoise.com`); das Signieren läuft über die Erweiterung Blurt Keychain (oder WhaleVault) | Ihren Blurt-Kontonamen und die Konten, deren Beitragsverlauf gelesen wird (die, denen Sie folgen, und jedes Konto, das dieses Gerät unter den Tags von ForkBuild posten gesehen hat, auf diesem Gerät gemerkt); was Sie posten, ist dauerhaft öffentlich auf der Chain, unter Ihrem eigenen Konto, und Bearbeitungen lassen die frühere Fassung in seinem Verlauf. Jede Transaktion kostet Ihr Konto eine kleine Gebühr in BLURT |
| Sie verteilen den Signierten Anspruch einer Veröffentlichung auf Blurt (*experimentell*) | der Bildhoster von Blurt (`img-upload.blurt.blog`), direkt oder, wenn der Browser ihn nicht erreicht, über das `/blurt-image`-Relay des Rendezvous-Servers, das nichts speichert | ein 320×200-Bild des Bauwerks für die Vorschau des Beitrags, signiert mit Ihrem Blurt-Posting-Schlüssel |
| Sie verteilen den Signierten Anspruch einer Veröffentlichung auf Steem (*experimentell*) | der Steem-Bildhoster (`steemitimages.com`), direkt oder, wenn der Browser ihn nicht erreicht, über das `/steem-image`-Relay des Rendezvous-Servers, das nichts speichert | ein 320×200-Bild des Bauwerks für die Vorschau des Beitrags, signiert mit Ihrem Steem-Posting-Schlüssel |
| Jemand öffnet einen Link, der sein Bauwerk enthält (`/b/…`), oder eine Website zeigt eine Vorschau davon | der Rendezvous-Server (`forkbuild-rendezvous.prazjp.workers.dev`) | den Link, der das Bauwerk und seinen Signierten Anspruch enthält; er speichert nichts |
| Jemand öffnet einen kurzen Link zu einem an alle gesendeten Bauwerk (`/n/…`), oder eine Website zeigt eine Vorschau davon | der Rendezvous-Server (`forkbuild-rendezvous.prazjp.workers.dev`), der die Nostr-Relays (`relay.damus.io`, `nos.lol`, `relay.primal.net`) nach der Notiz des Bauwerks fragt | den Link, der die Publikation des Bauwerks nennt; der Server speichert nichts, und Cloudflare behält Seite und Bild eines gefundenen Bauwerks einen Tag im Cache |
| Sie öffnen einen kurzen Link (`#/n/…`) | jedes Nostr-Relay unter **Netzwerkeinstellungen** | eine Anfrage nach den Notizen genau dieses Bauwerks (`forkbuild-build:<id>`); die neueste, die die Prüfung besteht, wird auf diesem Gerät geöffnet |
| Sie veröffentlichen oder entdecken etwas über Nostr mit den Standard-Relays | ForkBuilds eigenes Relay auf dem Rendezvous-Server (`forkbuild-rendezvous.prazjp.workers.dev/relay`), das es an `relay.damus.io`, `nos.lol` und `relay.primal.net` weiterreicht | dieselben Events und Anfragen, die diese Relays bekommen, und keine anderen: Es lehnt alles ab, was nicht von ForkBuild stammt, und speichert nichts |
| Jemand öffnet eine Seite, in die ein Bauwerk eingebettet ist (`embed.html#…`) | die Website, von der ForkBuild bereitgestellt wird (`bowo-prasetyo.github.io`) | Anfragen nach den Dateien der Einbettung, ohne Referrer; nie das Bauwerk, das im Teil der Adresse steht, den Browser nicht senden |
| Eine Website oder ein Editor fragt, wie ein `/b/…` (`/n/…`)-Link eingebettet wird (oEmbed) | `/oembed` des Rendezvous-Servers (`forkbuild-rendezvous.prazjp.workers.dev`) | den Link, der das Bauwerk und seinen Signierten Anspruch enthält; er speichert nichts |
| Sie öffnen einen geteilten Link zu einer Veröffentlichung (`#/view/…`) | der Steem- oder Blurt-Knoten, das Arweave-Gateway oder das IPFS-Gateway, das der Link nennt, dann die Ankündigungssubstrate, um sein Bauwerk zu finden | welchen Beitrag, welche Transaktion oder welche CID Sie öffnen |
| Sie verankern oder überprüfen Nachweise auf Bitcoin (*experimentell*) | eine Esplora-API (`blockstream.info`) | die Transaktion, die Sie senden oder nachschlagen |
| Sie überprüfen Nachweise auf Base (*experimentell*) | ein Base-JSON-RPC-Endpunkt (`mainnet.base.org`) | die Transaktion, die Sie nachschlagen |
| Sie verbinden eine Browser-Wallet (*experimentell*) | die Wallet-Erweiterung, die Sie wählen | was immer sie Sie bestätigen lässt |

ForkBuild sendet Ihren privaten Schlüssel, Ihre Passphrase oder Ihre
gespeicherten Bauwerke nie an einen dieser Server.

**Ein Link, der sein Bauwerk enthält** (von **Link kopieren** oder
**Teilen …** erstellt, bevor ein Bauwerk verteilt ist), trägt Ihre signierte
Geteilte Welt und das Bauwerk selbst. Er zeigt auf den Rendezvous-Server
(`forkbuild-rendezvous.prazjp.workers.dev/b/…`), damit Chat-Apps und soziale
Netzwerke den Titel des Bauwerks und ein Bild davon zeigen können: Wer den
Link öffnet, oder eine Website, die eine Vorschau davon zeigt, sendet ihn und
damit das Bauwerk an diesen Server. Er prüft die Signatur, zeichnet das Bild,
schickt Menschen weiter zur App (`#/s/…`, einem Teil der Adresse, den Browser
nie an einen Server senden) und speichert nichts. Cloudflare, das den Server
betreibt, kann die angefragten Adressen protokollieren. Einen Link zu
erstellen kontaktiert nichts. Wer den Link hat, sieht das Bauwerk, seinen
Titel, seine Beschreibung und den Namen des Autors sowie den öffentlichen
Schlüssel Ihrer Identität, wie bei jeder Geteilten Welt, die Sie verteilen.

**Ein kurzer Link** (stattdessen angeboten, sobald ein Bauwerk an alle
gesendet wurde, siehe **Wer kann es finden?** oben) enthält nur die ID der
Publikation des Bauwerks (`forkbuild-rendezvous.prazjp.workers.dev/n/…`). Wer ihn öffnet oder eine Website, die
eine Vorschau zeigt, schickt diese ID an den Rendezvous-Server. Er fragt die
öffentlichen Nostr-Relays nach der Notiz des Bauwerks, prüft sie wie einen
Link, der sein Bauwerk enthält, zeichnet das Bild, schickt die Leute weiter
zur App (`#/n/…`) und speichert nichts; die App fragt die Relays dann selbst
nach der Notiz. Das Bauwerk war auf diesen Relays bereits öffentlich, und
genau darauf beruht ein kurzer Link: Er funktioniert nicht mehr, wenn kein
Relay die Notiz behält. Bauwerke, die bei ihrem Link bleiben, bekommen nie
einen.

**Ein eingebettetes Bauwerk** (der Code, den **Einbetten** kopiert: ein
`<iframe>` von `embed.html#…` auf der Website, von der ForkBuild
bereitgestellt wird) trägt dasselbe: Ihre signierte Geteilte Welt und das
Bauwerk. Die Seite, in die es eingefügt wird, lädt die Einbettung von dieser
Website, die weder das Bauwerk erfährt (es steht im Teil der Adresse, den
Browser nie an einen Server senden) noch die Seite drumherum (der Rahmen
sendet keinen Referrer). Im Browser des Lesers prüft die Einbettung die
Signatur und das Bauwerk, zeigt es und speichert nichts; sie startet keine
der Verbindungen der App, es werden also keine Peers, Relays oder anderen
Netzwerke kontaktiert. Wer die Seite sehen kann, sieht das Bauwerk, wie bei
seinem Link.

**Relays werden nur bei Bedarf genutzt.** Eine Verbindung versucht immer
zuerst einen direkten Weg, dann einen über STUN gefundenen, und weicht nur
auf das TURN-Relay aus, wenn beides nicht klappt. Während Sie in einer
Lobby warten, fordern die Angebote, die Ihr Gerät bereithält, nie
Relay-Zugangsdaten an, sodass ein Aufenthalt in der Lobby das monatliche
Relay-Kontingent des Rendezvous-Servers nicht aufbraucht; die Person, die
sich mit Ihnen verbindet, fordert eines an, falls sie es braucht.

## Benachrichtigungen auf diesem Gerät

Wenn Sie **Auf diesem Gerät benachrichtigen** (im Feld 🔔) einschalten,
zeigt Ihr Gerät Ihre neuen Benachrichtigungen selbst an, während ForkBuild
in einem Hintergrund-Tab oder als installierte App geöffnet ist. Dafür wird
kein Push-Dienst genutzt und nichts irgendwohin gesendet: Die geöffnete
Seite übergibt die Benachrichtigung Ihrem Browser, der sie über Ihr
Betriebssystem anzeigt. Der Text der Benachrichtigung (zum Beispiel der
Titel eines Bauwerks und der Name seines Urhebers) kann dann im
Benachrichtigungsverlauf Ihres Geräts bleiben, wie bei jeder App. Schalten
Sie es im selben Feld aus, oder blockieren Sie die Benachrichtigungen von
ForkBuild in den Website-Einstellungen des Browsers.

## Wenn Sie eine eigene Kopie betreiben

Eine Installation bestimmt die obigen Standardwerte: ihren
Rendezvous-Server (`peer/RendezvousConfig.js`), ob dieser Server ein
TURN-Relay anbietet (`server/rendezvous-worker/README.md`), und die übrigen
Standardwerte unter **Netzwerkeinstellungen**. Der Standard-Rendezvous-Server
akzeptiert nur den Ursprung der offiziellen Website, daher braucht eine
anderswo gehostete Kopie einen eigenen (siehe
[docs/Deployment.md](../../Deployment.md) (Englisch)). Wenn Sie ForkBuild
für andere hosten, passen Sie diese Seite an und nennen Sie Ihre Server.

Die Besucherzählung läuft nur auf der offiziellen Website, eine anderswo
gehostete Kopie zählt also nichts. Um Ihre eigenen Besucher zu zählen,
ändern Sie die Adressen in `core/app/VisitorCount.js` und den `img-src`-Eintrag
in der Content Security Policy von `index.html`.
