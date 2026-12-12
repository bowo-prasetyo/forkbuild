<!-- translation-of: docs/user/09-PublicationsAndEvidence.md source-hash: 7a94f288453a4fe2 -->
# 09 — Signierte Einträge & externe Nachweise

<!-- languages -->
[English](../09-PublicationsAndEvidence.md) · [العربية](../ar/09-PublicationsAndEvidence.md) · **Deutsch** · [Español](../es/09-PublicationsAndEvidence.md) · [Français](../fr/09-PublicationsAndEvidence.md) · [Bahasa Indonesia](../id/09-PublicationsAndEvidence.md) · [日本語](../ja/09-PublicationsAndEvidence.md) · [한국어](../ko/09-PublicationsAndEvidence.md) · [Português (Brasil)](../pt-BR/09-PublicationsAndEvidence.md) · [中文（简体）](../zh/09-PublicationsAndEvidence.md)
<!-- /languages -->

> **Erweitert.** Zum Bauen, Teilen, Remixen und Herumlaufen mit Freunden
> brauchen Sie dieses Kapitel nicht: Das steht in den
> [Spielen-Kapiteln](README.md#spielen-der-reihe-nach-lesen). Lesen Sie weiter, wenn Sie wissen
> möchten, was darunter läuft.

> **Teilweise experimentell.** Die Seite Signierte Einträge ist eine
> reguläre Funktion: ihre Liste und Status, das Entfernen unbrauchbarer
> Einträge, das Ankündigen auf Nostr oder Arweave, das Speichern
> auf IPFS oder Arweave, das Verankern auf Arweave sowie alle vier Reiter
> einer Karte: **Snapshot**, **Dezentralisierung & Nachweise**,
> **Platzierungen & IPFS** und **Verlauf**. Der Rest ist **Experimentell**:
> Er funktioniert, kann sich aber in einer späteren Version ändern oder
> entfernt werden, und was er erzeugt, wird möglicherweise nicht übernommen.
> Die Seite kennzeichnet jeden solchen Teil mit einem Abzeichen
> **Experimentell**: jede Art der Verankerung außer Arweave, die Wallets und
> ihre Schritte für Bitcoin und Base, Steem, Blurt, entferntes IPFS-Pinning
> sowie den ganzen Bereich **Wallet- & Archivwerkzeuge**. Die
> Anleitungen [11](11-EvidenceAndStorage.md) und
> [12](12-ArchiveAndAchievements.md) sagen, welche ihrer Abschnitte
> experimentell sind. Bauen, Speichern, Veröffentlichen unter Entdecken,
> Remixen, Identitäten und Peers hängen von nichts davon ab.

Nichts hiervon ist nötig, um ForkBuild zu nutzen. Überspringen Sie es, wenn
Sie nur bauen, veröffentlichen und erkunden möchten.

Die Seite **Signierte Einträge** ist eine technischere Ebene als
Entdecken. Unter Entdecken geht es um Bauwerke und Welten; auf der Seite
Signierte Einträge geht es um **signierte Ansprüche** wie „Ich habe diese
Struktur entworfen“ oder „Ich nenne diesen Ort X“ und um die optionale
Tiefe, die Sie einem Anspruch geben können:

- **Diese Anleitung** — woher Ansprüche kommen, die Seite
  Signierte Einträge, [Kommentare](#kommentare) und
  [Lokaler Snapshot](#lokaler-snapshot) (was Ihr Gerät besitzt).
- **[Netzwerkeinstellungen](10-NetworkSettings.md)** — Gateways, Relays,
  Anbieter und Server für Peer-Verbindungen. Nicht experimentell und für
  alle nützlich.
- **[Nachweise & Speicher](11-EvidenceAndStorage.md)** — externe Nachweise
  (Bitcoin, Base, Arweave, Steem, Blurt), die Wallet-Abläufe,
  Snapshot-Platzierungen, Veröffentlichen auf IPFS, Steem und Blurt.
- **[Archiv & Erfolge](12-ArchiveAndAchievements.md)** — das
  dauerhafte Beobachtungsarchiv, Verweise und Erfolge.

## Zwei Bedeutungen von „veröffentlichen“

| | **Veröffentlichen** (Entdecken) | **Seite Signierte Einträge** |
|---|---|---|
| Was es teilt | Ein Bauwerk oder eine Welt | Einen signierten Datensatz: eine Geteilte Welt, die Urheberschaft einer Struktur oder einen Ortsnamen |
| Wo Sie es sehen | Entdecken, Ihre Seite (**Meine Bauwerke**), Weltansicht | Die Seite **Signierte Einträge** |
| Was Sie damit tun | Öffnen, erkunden, remixen | Es prüfen, seinen Inhalt holen, es verteilen und verankern |
| Anleitung | [Veröffentlichen & Remixen](04-PublishingAndForking.md) | Diese hier |

**Veröffentlichen** allein bringt eine Welt nicht auf die Seite
Signierte Einträge. **Mit Peers teilen** tut es: Es signiert die Welt als
**Geteilte Welt**, die zu Peers reisen kann (siehe
[Ein Bauwerk aus Entdecken, dezentral](#ein-bauwerk-aus-entdecken-dezentral)).
Alles, was Sie veröffentlicht haben, steht auf Ihrer eigenen Seite, **Mehr →
Meine Bauwerke** (die Bauwerke, die Ihr Name signiert hat), und unter Entdecken.

Die Seite Signierte Einträge hat kein **Öffnen**, **Erkunden** oder
**Remixen**, nicht einmal für eine Geteilte Welt. Sie zeigt den signierten
Datensatz, nicht die Welt. Um eine Geteilte Welt zu öffnen, zu erkunden
oder zu remixen, suchen Sie sie unter Entdecken, auf der Seite ihres Autors
oder in der Weltansicht. Eine, die Sie von einem Peer erhalten haben,
erscheint dort, sobald ihr Inhalt auf diesem Gerät ist. (Die einzige
Ausnahme ist **Im Editor öffnen** bei Ihrer eigenen Geteilten Welt, die
erneut veröffentlicht werden muss; siehe
[Bedeutung der Status](#bedeutung-der-status).)

Jeder Eintrag auf der Seite Signierte Einträge ist ein
*Eintrag*, und jeder gehört zu einer von drei Arten:

| Art | Was sie ist |
|---|---|
| **Geteilte Welt** | Eine veröffentlichte Welt, als signierter Datensatz, der zwischen Peers und Netzwerken reisen kann |
| **Bauplan-Zuschreibung** | Ein Anspruch, dass Sie eine Struktur entworfen haben |
| **Ortsnamensanspruch** | Ein Name für eine Region oder ein Wahrzeichen |

Weltansicht, Editor und Entdecken nennen den signierten Datensatz einer
Welt ebenfalls **Geteilte Welt**, wie in **Meine Geteilte Welt**,
**Geteilte Welt entdecken** und **Geteilte Welt auswählen**.

## Was einen Eintrag umgibt

Ein Eintrag ist nur der signierte Anspruch selbst. Alles andere, was
Sie auf seiner Karte und um ihn herum in der Weltansicht sehen, ist etwas,
das mit ihm getan oder an ihn angehängt wird. Nichts davon ist eine Art
von Eintrag, und nur der Eintrag selbst ist
erforderlich:

| Begriff | Wie … | Was es ist |
|---|---|---|
| **Eintrag** | das Buch selbst | Ein signierter Datensatz: eine Geteilte Welt, eine Bauplan-Zuschreibung oder ein Ortsnamensanspruch. Er trägt den Hash seines Inhalts und die Signatur seines Herausgebers. |
| **Inhalt** | der Ort, an dem gedruckte Exemplare lagern | Die Bytes, um die es im Eintrag geht, etwa die Steine einer Welt. Sie liegen immer zuerst auf diesem Gerät; **Auf … speichern** legt eine Kopie auf IPFS, Arweave, Steem oder Blurt ab, damit andere sie holen können. Siehe [Inhaltsanbieter](10-NetworkSettings.md#inhaltsanbieter). |
| **Snapshot** | ein gedrucktes Exemplar | Eine gespeicherte Kopie des Inhalts eines Eintrags, etwa der Steine einer Welt, die andere holen und gegen ihren Hash prüfen können. Siehe [Lokaler Snapshot](#lokaler-snapshot). |
| **Platzierung** | das Regal, in dem das Exemplar steht | Ein signierter Nachweis, wo ein Bauwerk in der Welt steht. Eine Geteilte Welt kann mehrere haben. Siehe [Platzieren oder remixen](WorldViewAdvancedTools.md#platzieren-oder-remixen). |
| **Ankündigung / Entdeckung** | ein Eintrag im Bibliothekskatalog | Ein kleiner signierter Hinweis auf Nostr, Arweave, Steem oder Blurt, dass der Eintrag oder der Snapshot existiert und wo die Kopie ist, damit Menschen, die nicht mit Ihnen verbunden sind, sie finden können. Siehe [Anbieter für Ankündigung / Entdeckung](10-NetworkSettings.md#anbieter-für-ankündigung--entdeckung). |
| **Nachweis / Verankerung** *(experimentell, außer auf Arweave)* | ein Notarstempel | Der Hash des Inhalts, in eine Blockchain-Transaktion geschrieben (Bitcoin, Base, Arweave, Steem oder Blurt), als Nachweis, dass er zu diesem Zeitpunkt existierte. Sie speichert und kündigt nichts an. Siehe [Nachweise & Speicher](11-EvidenceAndStorage.md). |
| **Kommentare** | Leserrezensionen | Kommentare, die jeder mit einem Namen an einen Eintrag hängen kann, jeweils vom Kommentierenden signiert, nicht vom Herausgeber. Siehe [Kommentare](#kommentare). |

Sie erstellen also einen Eintrag; dann können Sie, wenn Sie
möchten, seinen Inhalt speichern, ihn ankündigen, verankern und (bei einer
Geteilten Welt) platzieren; und jeder kann ihn kommentieren.

## Woher ein Eintrag kommt

Auf der Seite Signierte Einträge selbst erstellen Sie nie einen Anspruch.
Sie listet Ansprüche auf, die Sie anderswo erstellt haben, solche, die
Peers Ihnen gesendet haben, und Bauwerke aus Entdecken, die in
dezentraler Form angekommen sind. Ortsnamensansprüche lassen sich auch
direkt über Nostr finden, ohne Peer; siehe
[Ortsnamen in der Nähe](WorldViewAdvancedTools.md#ortsnamen-in-der-nähe--ansprüche-von-jedem-entdecken).

### Die Urheberschaft einer Struktur beanspruchen

Öffnen Sie das Feld **Info** einer Struktur aus **Meine Strukturen** in der
Baubibliothek des Editors. Hat sie eine Bauplan-Identität (die meisten
gespeicherten Strukturen haben eine), bietet ihr Abschnitt **Zuschreibung
durch die Gemeinschaft**:

- **Urheberschaft beanspruchen** — signiert mit Ihrer aktuellen Identität
  einen Anspruch, dass Sie sie entworfen haben. Sichtbar, bis Sie sie
  beansprucht haben.
- **Zuschreibung exportieren** — speichert Ihren Anspruch als Datei, die
  Sie jemandem geben können.
- **Im Netzwerk veröffentlichen** — kündigt Ihren Anspruch jedem Peer an,
  mit dem Sie verbunden sind, was ihn auf dessen Seite Signierte Einträge
  bringt, und auf Ihre.

Sobald er veröffentlicht ist, bietet das Feld an, ihn zu **Verteilen**,
damit auch Personen, die nicht mit Ihnen verbunden sind, ihn finden können.
**Verteilen** öffnet denselben Dialog, den der Editor nach dem
Veröffentlichen einer Welt anbietet, nur mit der Hälfte für den Signierten
Anspruch (ein Urheberschaftsanspruch hat keinen Snapshot): Wählen Sie, wo
sein Inhalt gespeichert und wo er angekündigt wird, und klicken Sie dann auf
**Signierten Anspruch verteilen**. **Nicht jetzt** blendet das Angebot aus;
Sie können den Anspruch später immer noch über seine Karte auf der Seite
Signierte Einträge verteilen (siehe [Verteilung](Distribution.md)).

### Einen Ort benennen

Öffnen Sie in der Weltansicht das Namensfeld einer Region oder eines
Wahrzeichens und nutzen Sie **Einen Namen veröffentlichen** (siehe
[Geografische Orte](03-WorldView.md#geografische-orte)). Das kündigt Ihren
verbundenen Peers einen signierten Anspruch an.

Direkt nach dem Veröffentlichen bietet das Feld an, den Namen zu
**Verteilen**, damit auch Personen, die nicht mit Ihnen verbunden sind, ihn
finden können, zum Beispiel über
[Ortsnamen in der Nähe](WorldViewAdvancedTools.md#ortsnamen-in-der-nähe--ansprüche-von-jedem-entdecken).
Wählen Sie das **Netzwerk** (Arweave, Blurt, Nostr oder Steem; es beginnt mit Ihrem
[Anbieter für Ankündigung / Entdeckung](10-NetworkSettings.md#anbieter-für-ankündigung--entdeckung))
und klicken Sie auf **Verteilen**, oder auf **Nicht jetzt**, um es zu
überspringen. Sie können jeden Anspruch auch später verteilen: Öffnen Sie im
Namensfeld **Mehr** und klicken Sie unter **Alle Ansprüche** daneben auf
**Verteilen**. Veröffentlichen und Verteilen bleiben getrennte Schritte:
Keiner tut den anderen. Ein Erfolg nennt das Netzwerk, in dem der Name
angekündigt wurde; ein Fehlschlag zeigt den Grund, meist eine fehlende
Nostr-Browsererweiterung oder ein Netzwerk, das auf diesem Gerät nicht
eingerichtet ist.

### Eine von einem Peer empfangen

Wenn Sie sich mit einem Peer verbinden (siehe
[Peer-Verbindungen & Freunde](07-PeerConnectionsAndFriends.md)), erhält Ihr
Gerät alles, was er veröffentlicht hat, nicht nur, was er veröffentlicht,
während Sie verbunden sind. Ein empfangener Anspruch ist nur ein gültig
signierter Datensatz: Sein Inhalt ist nicht auf Ihrem Gerät, bis Sie ihn
mit **Von Peers abrufen** (unten) holen.

### Ein Bauwerk aus Entdecken, dezentral

Eine Karte kann auch eine **Geteilte Welt** enthalten — dieselbe Art von
Objekt wie ein Eintrag unter Entdecken, verpackt für die dezentrale Reise.
**Mit Peers teilen** unter Entdecken erstellt eine für Ihre eigenen Welten
(siehe
[Mit verbundenen Peers teilen](04-PublishingAndForking.md#mit-verbundenen-peers-teilen)).
Sobald Sie eine hier mit **Erneut prüfen** oder **Von Peers abrufen**
auflösen, kommt sie in die Suche von Entdecken, auf die Seite ihres
Autors und in die Weltansicht und bleibt dort auch nach einem Neuladen.

## Die Seite Signierte Einträge

Öffnen Sie **Signierte Einträge** (**Mehr → Erweitert**). Sie listet jeden
signierten Eintrag auf, den dieses Gerät erfasst hat, Ihren oder den
eines Peers. Ganz unten enthält der eingeklappte Bereich **Wallet- &
Archivwerkzeuge** seitenweite Werkzeuge in drei Reitern:
**Blockchain-Verankerung**, **Archivwerkzeuge** und **Verweise & Erfolge**
(siehe Anleitungen [11](11-EvidenceAndStorage.md) und
[12](12-ArchiveAndAchievements.md)). Der Link dorthin in der Einleitung
der Seite und in jedem Schritt, der zuerst eine beobachtete Wallet
braucht, öffnet ihn für Sie.

Der Bereich wird nur angezeigt, solange **Experimentelle Werkzeuge
anzeigen** in den [Netzwerkeinstellungen](10-NetworkSettings.md#experimentelle-werkzeuge-anzeigen) eingeschaltet ist; bis
dahin verweist die Einleitung stattdessen auf die Netzwerkeinstellungen.
Ein Schritt, der zuerst eine beobachtete Wallet braucht, öffnet den Bereich
trotzdem für diesen Besuch.

Jede Karte eines Eintrags zeigt:

- Seinen Namen, sobald sein Inhalt geprüft wurde: den Titel einer Geteilten
  Welt oder einen Ortsnamen. Andernfalls, oder bei einem
  Urheberschaftsanspruch, die Art des Eintrags.
- Die Art des Eintrags (unter dem Namen, wenn es einen gibt) und
  wer ihn veröffentlicht hat, gekürzt auf die letzten paar Zeichen seiner
  ID.
- Ein **Statusabzeichen** (siehe
  [Bedeutung der Status](#bedeutung-der-status)), jedes Mal neu ermittelt,
  wenn die Seite lädt oder Sie auf **Erneut prüfen** klicken.
- Eine einzeilige Zusammenfassung des Anspruchs: Fingerabdruck und
  Beanspruchender einer Zuschreibung oder ein Ortsname und sein
  Beanspruchender.
- **Von Peers abrufen**, solange der Inhalt nicht verfügbar ist
  (deaktiviert, wenn kein Peer verbunden ist). Es fragt nacheinander jeden
  verbundenen Peer nach den Bytes und nimmt sie erst an, nachdem Ihr Gerät
  sie gegen den Inhalts-Hash geprüft hat.
- **Erneut prüfen** — ermittelt den Status jetzt neu.

Darunter zwei eingeklappte Abschnitte:

- **Verteilung** — den Eintrag ankündigen, seinen Inhalt speichern
  und ihn verankern. Speichern und Verankern beginnen jeweils mit einer
  Schaltfläche für den Anbieter, den Sie unter **Konfigurieren**
  gespeichert haben (**Auf IPFS speichern**, **Auf Steem verankern**),
  während jeder andere Anbieter unter **Weitere …optionen** eingeklappt
  ist. Ohne gespeicherten Anbieter, den sie nutzen kann, erscheinen
  stattdessen alle Optionen. Steem, Blurt und entferntes IPFS-Pinning sind
  überall, wo sie angeboten werden, als **Experimentell** gekennzeichnet,
  ebenso jede Art der Verankerung außer Arweave. Siehe
  [Von der Seite Signierte Einträge verteilen](#von-der-seite-signierte-einträge-verteilen)
  und [Nachweise & Speicher](11-EvidenceAndStorage.md).
- **Details**, in vier Reitern:

| Reiter | Was dort ist |
|---|---|
| **Snapshot** | [Lokaler Snapshot](#lokaler-snapshot): was dieses Gerät besitzt und wie man es bekommt. |
| **Dezentralisierung & Nachweise** | [Dezentralisierung](#dezentralisierung-auf-einen-blick), die [Nachweisliste](11-EvidenceAndStorage.md#die-nachweisliste) und die Transaktionsschritte für Bitcoin und Base (experimentell). |
| **Platzierungen & IPFS** | Die Liste der [Snapshot-Platzierungen](11-EvidenceAndStorage.md#snapshot-platzierungen) und [Veröffentlichen auf IPFS](11-EvidenceAndStorage.md#veröffentlichen-auf-ipfs) (Experimentell). |
| **Verlauf** | **Domänenübergreifende Zeitleiste zeigen**: jede IPFS-, Bitcoin- und Base-Beobachtung, die dieses Gerät zu diesem Eintrag aufgezeichnet hat, in zeitlicher Reihenfolge, aus dem [Beobachtungsarchiv](12-ArchiveAndAchievements.md), daher über Besuche hinweg erhalten; oder ein Hinweis, dass noch nichts aufgezeichnet ist. |

### Bedeutung der Status

| Abzeichen | Bedeutung |
|---|---|
| **Verfügbar** | Der Inhalt ist jetzt auf diesem Gerät. |
| **Inhalt nicht verfügbar** | Der Anspruch ist echt, aber der Inhalt ist noch nicht hier. Versuchen Sie **Von Peers abrufen**. |
| **Ungültiger Eintragsumschlag** / **Ungültige Eintragssignatur** | Der Datensatz ist fehlerhaft oder wurde nicht echt signiert. |
| **Der Inhalt passt nicht zu seinem eigenen Verweis** / **Ungültiger Inhalt** / **Ungültige Inhaltssignatur** | Der Inhalt passt nicht zu dem, was der Eintrag behauptet. |
| **Eine domänenspezifische Prüfung ist fehlgeschlagen** | Wohlgeformt und signiert, besteht aber eine Prüfung nicht, die für ihre Art gilt. |
| **Nicht unterstützte Eintragsart** | Diese Version kann diese Art von Eintrag nicht anzeigen. |

Diese beschreiben, ob der Datensatz gültig ist, nicht, ob das Design oder
der Name etwas taugt.

Ein Eintrag, dessen Status etwas anderes als **Verfügbar** oder
**Inhalt nicht verfügbar** ist, kann nicht geöffnet, verteilt oder
verankert werden und bekommt daher keine vollständige Karte. Diese werden
ganz unten auf der Seite in einer eingeklappten Gruppe „*N*
Einträge, die nicht verwendet werden können“ gesammelt, jeweils
mit ihrem Status, dem Grund, **Erneut prüfen** und **Von diesem Gerät
entfernen**. Auch unter **Mehrere Einträge verankern** fehlen
sie. Der häufigste Grund ist ein Eintrag, der erstellt wurde,
bevor Inhalts-Hashes zu SHA-256 wurden: Nur sein Autor kann das beheben,
indem er ihn erneut veröffentlicht.

Ist eine davon **Ihre** (von einer Identität auf diesem Gerät signiert) und
nur wegen ihres alten Hashes durchgefallen, steht sie mit einem Abzeichen
**Ihre** an erster Stelle. Statt „ihr Autor muss sie erneut
veröffentlichen“ sagt sie Ihnen, wie:

| Art | So veröffentlichen Sie sie erneut |
|---|---|
| **Geteilte Welt** | Veröffentlichen Sie die Welt erneut aus dem Editor und dann unter Entdecken darunter **Mit Peers teilen** (**Entdecken öffnen**). |
| **Bauplan-Zuschreibung** | Öffnen Sie im Editor das Feld **Info** der Struktur, **Für dieses Design erneut signieren**, dann **Im Netzwerk veröffentlichen** (**Editor öffnen**). |
| **Ortsnamensanspruch** | Öffnen Sie in der Weltansicht das Namensfeld des Ortes und nutzen Sie erneut **Einen Namen veröffentlichen**. |

Bei einer Welt geht die Karte noch einen Schritt weiter, wenn dieses Gerät
noch seinen eigenen Nachweis dessen hat, was Sie veröffentlicht haben: Sie
trägt den Namen der Welt (**Meine Burg** statt **Geteilte Welt**), und
**Im Editor öffnen** öffnet diese Welt, bereit zum erneuten
Veröffentlichen. Name und Link stammen aus Ihrem eigenen Nachweis, nie aus
dem Inhalt des alten Eintrags, den niemand prüfen kann. Ist der Nachweis
weg (Sie haben diese Welt inzwischen zurückgezogen), zeigt die Karte wie
oben **Entdecken öffnen**.

Die neue Kopie bekommt ihre eigene Karte; entfernen Sie dann die alte. Die
alte wird nie angenommen, auch wenn sie Ihre ist: Dieses Gerät speichert
auch Inhalte, die es von Peers erhalten hat, daher kann der alte Hash
nicht beweisen, welche Bytes Sie veröffentlicht haben.

**Von diesem Gerät entfernen** (oder **Alle *N* von diesem Gerät
entfernen** oben in der Gruppe) bittet um Bestätigung und vergisst den
Eintrag dann hier. Es zieht nichts zurück und erreicht niemanden
sonst, und ein verbundener Peer, der den Eintrag noch hat, kann
ihn erneut ankündigen. Nur Einträge in dieser Gruppe lassen
sich entfernen.

Das Entfernen eines Eintrags berührt nie Ihre Bauwerke. Das Bauwerk hinter
einer Geteilten Welt bleibt im Editor, unter Entdecken und auf Ihrer Seite
(**Mehr → Meine Bauwerke**); nur die Kopie des signierten Eintrags auf
diesem Gerät verschwindet. Um ein solches Bauwerk erneut mit Peers zu
teilen, öffnen Sie es, **Veröffentlichen** Sie es und wählen Sie **Mit
Peers teilen**: Das erstellt einen neuen Eintrag.

### Von der Seite Signierte Einträge verteilen

**Verteilung → Ankündigung / Entdeckung** hat zwei Karten:

- **Eintrag** kündigt den signierten Eintrag selbst auf
  dem gewählten **Substrat** an (Arweave, Nostr, Steem oder Blurt; die
  letzten beiden sind experimentell). Sie beginnt mit Ihrem
  [Anbieter für Ankündigung / Entdeckung](10-NetworkSettings.md#anbieter-für-ankündigung--entdeckung).
- **Snapshot** speichert den Inhalt unter **Inhalt** und kündigt ihn auf
  seinem eigenen **Substrat** an, das ebenfalls mit diesem Anbieter
  beginnt. Bei einer Welt ist es der eigene Snapshot der Welt, angekündigt
  zusammen mit dem Ort, an dem ihr Herausgeber sie platziert hat, wenn
  dieses Gerät diese signierte Platzierung hat — wie **Verteilen** in der
  Weltansicht. Bei jeder anderen Art ist es der Inhalt des
  Eintrags, allein über seinen Hash angekündigt. Dieses Gerät
  braucht die Bytes: Bei einer Welt, die Sie nicht geöffnet haben, öffnen
  Sie sie zuerst in der Weltansicht oder holen Sie sie von einem Peer.

Das Ergebnis nennt das genutzte Substrat, etwa **Steem: Angekündigt**, und
sagt bei einer Welt, ob die Platzierung ihres Herausgebers mitging.
**Nicht angekündigt** bedeutet, dass nur die Ankündigung fehlgeschlagen
ist; der Inhalt wurde gespeichert.

## Kommentare

Jeder mit einem Namen kann jeden Eintrag kommentieren, der
sich auflösen lässt: ein Bauwerk aus Entdecken, einen
Urheberschaftsanspruch oder einen Ortsnamen. Es gibt keine Prüfung auf
Eigentum, keine Freundschaftspflicht und keine Moderation.

Kommentare finden Sie:

- unter **Entdecken** und auf Autorenseiten: die Schaltfläche
  **Kommentieren** auf jeder Karte und in jeder Listenzeile;
- im Feld
  [Meine Geteilte Welt](WorldViewAdvancedTools.md#meine-geteilte-welt--ihren-eigenen-snapshot-verteilen-ohne-peers)
  der Weltansicht, in dessen Abschnitt **Kommentare**;
- bei einer ausgewählten **Begegnung in der Welt**: ihre Schaltfläche
  **Kommentieren**.

Jede zeigt die Kommentare, den ältesten zuerst, mit der Identität jedes
Autors. Mit gewähltem Namen bekommen Sie ein Textfeld und **Kommentar
senden**; sonst einen Hinweis, einen Namen zu wählen.

Kommentare sind dauerhaft: kein Bearbeiten, Löschen oder Antworten.

### Wie Kommentare reisen

Ein unter **Entdecken** gesendeter Kommentar wird auf Ihrem Gerät
gespeichert, an die Peers gesendet, mit denen Sie verbunden sind, und im
neben **Kommentar senden** gewählten Netzwerk veröffentlicht (Nostr,
Arweave, Steem oder Blurt; es beginnt mit Ihrem
[Anbieter für Ankündigung / Entdeckung](10-NetworkSettings.md#anbieter-für-ankündigung--entdeckung)),
damit auch Menschen ihn finden, die nicht verbunden waren. Das Schließen
des Abschnitts (**Kommentare ausblenden**) verwirft alles, was Sie
eingegeben, aber nicht gesendet haben. In der Weltansicht unter **Meine
Geteilte Welt** oder **Begegnungen in der Welt** gesendete Kommentare
reisen auf dieselbe Weise, mit derselben Netzwerkwahl neben **Kommentar
senden**.

Soll ein Kommentar in keinem Netzwerk landen, wählen Sie stattdessen **Nur
lokal & Peers**. Er wird auf Ihrem Gerät gespeichert und nur an die gerade
verbundenen Peers gesendet, daher brauchen Sie kein Netzwerkkonto. Wer beim
Senden nicht verbunden ist, erhält ihn nicht, und später kann ihn niemand in
einem Netzwerk finden.
Damit jedes Kommentarformular damit beginnt, wählen Sie es unter
**Kommentare** auf der Seite [Anbieter für Ankündigung /
Entdeckung](10-NetworkSettings.md#anbieter-für-ankündigung--entdeckung).

Inzwischen ein Netzwerkkonto angelegt, oder soll ein Kommentar auch in ein
anderes Netzwerk? Unter jedem Ihrer eigenen Kommentare steht, an welche
Netzwerke dieses Gerät ihn gesendet hat, oder *Von diesem Gerät noch an kein
Netzwerk gesendet.* **Verteilen** sendet ihn dort an das gewählte Netzwerk
und meldet, ob es geklappt hat; ein Netzwerk, an das er schon ging, ist
markiert und kann nicht erneut gewählt werden. Nur wer den Kommentar unter
diesem Namen geschrieben hat, sieht das, denn nur sie können den Kommentar für
ein Netzwerk signieren, und die Zeile kennt nur, was dieses Gerät gesendet
hat.

Die Kommentare anderer erreichen Sie:

- von verbundenen Peers, sobald sie gesendet werden;
- aus den Netzwerken, wenn Sie die Kommentare eines Eintrags
  öffnen und wann immer Sie auf **Nach neuen Kommentaren suchen** klicken.
  So sehen Sie Kommentare, die gesendet wurden, während Sie offline waren.

Die Zeile neben der Schaltfläche meldet die letzte Suche, etwa *2 neue
Kommentare gefunden* oder *Keine neuen Kommentare gefunden* (was nur die
Netzwerke abdeckt, die geantwortet haben). Ein nicht erreichbares Netzwerk
wird genannt (*Arweave nicht verfügbar*); antwortet keines, sehen Sie
*Nostr und Arweave nicht erreichbar — es werden die auf diesem Gerät
gespeicherten Kommentare angezeigt.* Nur Einträge, deren
Kommentare Sie öffnen, werden geprüft. Die Signatur jedes geholten
Kommentars wird geprüft, und keiner wird doppelt gezählt.

Wenn jemand einen Eintrag kommentiert, den Sie veröffentlicht
haben, erscheint ein Eintrag **Neuer Kommentar zu Ihrem Bauwerk** in Ihrem
[Benachrichtigungsverlauf](03-WorldView.md#orientierung-und-orte) (die
Schaltfläche 🔔 in der Kopfzeile).

## Lokaler Snapshot

Im Reiter **Snapshot** einer Karte beantwortet **Lokaler Snapshot** eine
Frage: Besitzt dieses Gerät gerade die Bytes für den Inhalt dieses
Eintrags? Es prüft weder Signaturen noch Platzierungen und
kontaktiert das Netzwerk nur, wenn Sie auf eine der Abrufaktionen klicken.

### Prüfen, was Sie haben

**Lokalen Snapshot prüfen** (danach **Erneut prüfen**):

| Abzeichen | Bedeutung |
|---|---|
| **Verfügbar** | Die Bytes sind hier und passen zum Inhalts-Hash. |
| **Nicht verfügbar** | Unter diesem Hash wurde nie etwas gespeichert. |
| **Hash-Abweichung** | Unter diesem Hash ist etwas gespeichert, aber es passt nicht mehr. |

Zwei Menschen mit demselben Eintrag können verschiedene Antworten
bekommen, weil ihr Speicher sich unterscheidet. Nach einer Prüfung lautet
eine Zeile *Eintrag: lokal bekannt / lokal nicht bekannt · Snapshot:
verfügbar / nicht verfügbar*: ob dieses Gerät den signierten
Eintrag erfasst hat und ob es gültige Bytes besitzt.

Findet die Prüfung keine gültigen Bytes, verweist ein Hinweis auf die Wege,
sie hereinzuholen (unten). Nichts versucht es von selbst erneut.

### Die Bytes hereinholen

Drei Aktionen, jede ein eigener Klick:

**Snapshot importieren** — zeigt eine Dateiauswahl und ein Einfügefeld für
ein **Snapshot-Übertragungspaket der Veröffentlichung** (ein JSON-Bündel
mit dem Inhalt eines Eintrags). Wählen Sie eines oder fügen Sie es
ein und klicken Sie dann erneut auf **Snapshot importieren**.

| Abzeichen | Bedeutung |
|---|---|
| **Importiert** | Gespeichert und gegen seinen Hash geprüft. |
| **Bereits verfügbar** | Passende Bytes waren schon hier. |
| **Import abgelehnt** | Die Bytes des Pakets passen nicht zu seinem eigenen Hash. |
| **Der Snapshot wurde nicht importiert** | Kein gültiges Paket. |

**Snapshot von Peer holen** — wählen Sie einen verbundenen Peer und
klicken Sie auf **Snapshot von Peer holen** (danach **… erneut**). Es
fragt nur diesen Peer.

| Abzeichen | Bedeutung |
|---|---|
| **Erhalten** | Die Bytes des Peers passen zum Inhalts-Hash. |
| **Bereits verfügbar** | Passende Bytes waren schon hier. |
| **Derzeit nicht verfügbar** | Der Peer hat nicht geantwortet oder hat sie nicht. |
| **Abgelehnt** | Die Bytes des Peers passten nicht. |

**Snapshot materialisieren**, aus einer Platzierung (siehe
[Snapshot-Platzierungen](11-EvidenceAndStorage.md#snapshot-platzierungen)),
ist der dritte Weg. Sobald einer der drei gelingt, nennt eine Zeile
**Quelle:** den jüngsten erfolgreichen: „Übertragungspaket“,
„Platzierung“ oder „Peer“.

### Welche Peers haben es?

**Welche Peers haben es?** fragt Ihre verbundenen Peers, ob sie die Bytes
haben, ohne sie zu holen. Jeder verbundene Peer steht angehakt in der
Liste; entfernen Sie den Haken bei denen, die Sie nicht fragen wollen, und
klicken Sie dann auf **Ausgewählte Peers fragen** (danach **Ausgewählte
Peers erneut fragen**). Die letzte Antwort jedes Peers erscheint mit ihrem
Zeitpunkt, dazu die Summen: **Verfügbar**, **Nicht verfügbar** oder
**Nicht feststellbar** (keine Antwort rechtzeitig). Eine Antwort ist das,
was dieser Peer in diesem Moment gesagt hat, kein Versprechen.

Ein Peer, der **Verfügbar** geantwortet hat, bekommt einen eigenen Knopf
**Snapshot von *Peer* holen**. Er bittet nur diesen Peer um die Bytes und
prüft sie, wie **Snapshot von Peer holen**; von niemand anderem wird je
etwas für Sie geholt. **Antworten dieses Besuchs zeigen** listet jede
Antwort in einer eigenen Zeile auf (etwa `20:21:04 — Alice → Verfügbar`);
klicken Sie auf eine Zeile für den ganzen Bericht, den Eintrag und
den Inhalts-Hash. Eine Zeile wird nie umgeschrieben.

### Versuche bei diesem Besuch

Sobald Sie versucht haben, die Bytes hereinzuholen, zählt **Versuche bei
diesem Besuch** die Versuche dieses Besuchs nach Ergebnis und nach Quelle.
Ein Versuch, der die Bytes gespeichert hat, heißt nicht, dass sie noch hier
sind; das sagt **Lokalen Snapshot prüfen**. **Beschaffungsverlauf zeigen**
listet jeden Versuch auf (etwa `20:16 — Peer → Hash-Abweichung`); klicken
Sie auf einen für sein Ergebnis, den Eintrag und den Inhalts-Hash.

## Dezentralisierung auf einen Blick

Im Reiter **Dezentralisierung & Nachweise** vergleicht
**Dezentralisierung**, sobald ein Eintrag einen Anker oder eine
Platzierung hat,
[Externe Nachweise](11-EvidenceAndStorage.md#externe-nachweise) und
[Snapshot-Platzierungen](11-EvidenceAndStorage.md#snapshot-platzierungen):

- **Eintrag: lokal bekannt / lokal nicht bekannt** — ob dieses Gerät
  den signierten Eintrag erfasst hat.
- Zwei Karten damit, wie viele Ansprüche jeder Art bekannt sind und ob sie
  beim Inhalts-Hash übereinstimmen (**Übereinstimmung**) oder nicht
  (**Widerspruch**). Stimmt eine überein und widerspricht die andere, sagt
  das ein Satz; Übereinstimmung bei der einen bürgt nicht für die andere.
  Gibt es noch keine Ansprüche einer Art, steht dort stattdessen **Noch
  nichts zu vergleichen**.
- **Mit Peers synchronisieren** (danach **Erneut synchronisieren**) fragt
  jeden verbundenen Peer nach Ankern und Platzierungen, die Sie nicht
  haben, und meldet für jede Art **Neue Ansprüche** und **Bereits
  bekannt**.
- **Wissen des Replikats zeigen** listet für jeden Anker und jede
  Platzierung auf, wie dieses Gerät davon erfahren hat (**Beschaffung**:
  *Lokal erfahren*, *Über Paketimport erfahren* oder *Über Austausch mit
  Peers erfahren*), **Zuerst gesehen** und den aktuellen Zustand von
  **Überprüfung** / **Auflösung**. Es kontaktiert kein Netzwerk.

## Was ein Neuladen übersteht

Signierte Ansprüche und erfasste Tatsachen bleiben erhalten; Prüfungen,
Versuche und Ansichten in Arbeit nicht.

| Bleibt auf diesem Gerät | Wird beim Neuladen zurückgesetzt |
|---|---|
| Erfasste Nachweise und Platzierungen sowie das **Lokale Wissen** zu jedem | Ergebnisse von **Nachweise überprüfen** und **Snapshot auflösen** |
| Snapshot-Bytes, die Sie importiert, abgerufen oder materialisiert haben | Alles andere unter **Lokaler Snapshot**: Prüfungen, Versuchsverlauf, die Zeile **Quelle:**, Prüfungen und Vergleiche bei Peers |
| Zahlen unter **Dezentralisierung** (bei jedem Laden neu ermittelt) | Ergebnisse von **Mit Peers synchronisieren** |
| — | **Veröffentlichen auf IPFS**: die Anbieterkonfiguration, Ergebnisse, der angezeigte Verlauf und der Überprüfungsverlauf |
| Datensätze unter **Bitcoin-/Base-Ankereinträge**, beim Finalisieren erstellt | Verbindung, Guthaben- oder Kontobeobachtung, Plan, Prüfung, Signatur, finalisierte Transaktion, Sendeergebnis und angezeigter Bestätigungs- oder Aufnahmeverlauf der Wallet-Abläufe |
| Das **Beobachtungsarchiv** der Einträge (jede IPFS-Veröffentlichung und -Überprüfung, jedes Bitcoin-Senden, jede Bestätigung und jeder Inhaltsnachweis sowie jede Base-Aufnahme), bis **Archiv leeren** | — |
| Eintragsverweise | Welche Karten und Zeilen Sie geöffnet hatten |

Nach einem Neuladen sind die Ergebnisse eines Ablaufs oder einer
IPFS-Veröffentlichung weiterhin im
[Beobachtungsarchiv](12-ArchiveAndAchievements.md#das-beobachtungsarchiv-der-einträge),
im Lebenszyklus eines Datensatzes oder (bei Bitcoin) unter Historische
Nachweise zu Bitcoin-Ankern zu sehen. Verbinden Sie die Wallet erneut oder
konfigurieren Sie den Pinning-Anbieter neu, um weiterzumachen.

## Wie geht es weiter?

Ihre Bauwerke teilen Sie weiterhin über
[Veröffentlichen & Remixen](04-PublishingAndForking.md). Um hier weiter zu
gehen, lesen Sie [Nachweise & Speicher](11-EvidenceAndStorage.md).
