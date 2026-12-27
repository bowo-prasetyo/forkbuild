<!-- translation-of: docs/Privacy.md source-hash: 522da850ce7e15ac -->
# Privacidad

<!-- languages -->
[English](../../Privacy.md) · [العربية](../ar/Privacy.md) · [Deutsch](../de/Privacy.md) · **Español** · [Français](../fr/Privacy.md) · [Bahasa Indonesia](../id/Privacy.md) · [日本語](../ja/Privacy.md) · [한국어](../ko/Privacy.md) · [Português (Brasil)](../pt-BR/Privacy.md) · [中文（简体）](../zh/Privacy.md)
<!-- /languages -->

ForkBuild no tiene cuentas y no lo rastrea. Guarda su trabajo en su propio
navegador y habla con otras computadoras solo para las funciones que lo
necesitan, además de un recuento anónimo de visitantes, una vez al día, cuando se usa un enlace para compartir y cuando se instala, para que sus creadores sepan
aproximadamente cuántas personas lo usan y comparten construcciones
(consulte «Recuento de visitantes» más abajo, y cómo desactivarlo). Esta página
muestra lo que guarda, y cada servidor con el que puede comunicarse y
cuándo.

## Lo que se queda en su dispositivo

Todo lo de abajo vive en el almacenamiento de este navegador (la base de
datos IndexedDB `forkbuild`; los navegadores sin IndexedDB usan
`localStorage`, con claves que empiezan con `forkbuild:`) y nunca sale del
dispositivo a menos que usted lo publique, lo exporte o lo envíe:

- sus construcciones, las copias de recuperación de los cambios sin guardar y
  las estructuras guardadas;
- sus identidades: la clave pública de cada una, y su clave privada,
  cifrada con su frase de contraseña a menos que haya elegido crearla sin
  una;
- la clave portadora con la que sus construcciones se envían a todos (una clave de Nostr, creada la primera vez que elige **Todos** en **¿Quién puede encontrarla?**). No es su identidad ni firma nada suyo: quien la tuviera solo podría enviar notas que cada lector comprueba con la firma de su propia identidad;
- su respuesta a **¿Quién puede encontrarla?**;
- una identidad creada solo con un nombre, al publicar o pasear por
  primera vez, no tiene frase de contraseña hasta que añada una en
  **Mis identidades**, así que cualquier cosa que pueda leer el
  almacenamiento de este sitio podría firmar como ella;
- los pares conocidos, los amigos, las personas que sigue, los bloqueos, el
  historial de chat y los mensajes en cola (no se le avisa a nadie que
  usted lo sigue, y nunca se envía nada sobre un seguimiento);
- el perfil de su avatar (si recorre la Vista del mundo antes de elegir un
  nombre, es un invitado: ese avatar no se guarda en ningún lugar, ni
  siquiera aquí, y nunca se envía a nadie), la configuración (incluido si la Vista del mundo
  reproduce sonido, a qué volumen, en 3D o estéreo, y con o sin música, si muestra sus
  herramientas avanzadas, si allí siempre es de día, si allí el sol y la luna proyectan sombras, a dónde envía Publicar sus construcciones, el idioma que eligió, y si el aspecto es claro, oscuro o sigue al dispositivo;
  si no eligió ninguno, ForkBuild lee en el dispositivo los idiomas
  preferidos del navegador y no los envía a ningún lugar), y el nombre de
  usuario y la credencial de un servidor TURN si ingresa uno en
  **Configuración de red**;
- si este navegador participa en el recuento diario de visitantes, y el
  último día en que lo hizo;
- las publicaciones de otras personas que este dispositivo encontró y
  verificó, desde pares, enlaces, la Vista del mundo o la búsqueda de
  Explorar en las redes, y, para las encontradas en las redes, dónde se
  leyó el registro firmado de cada una;
- los identificadores de las publicaciones que retiró en este dispositivo,
  para que la búsqueda de Explorar en las redes no vuelva a listar
  copias que distribuyó antes.
- a qué redes envió este dispositivo cada uno de sus comentarios, y cuándo,
  para que cada comentario pueda indicar adónde fue.
- cada registro de corazón que este dispositivo hizo o aceptó, la red
  elegida para los corazones, a qué redes se envió cada uno de sus propios
  corazones (con el evento de Nostr, para que retirar un corazón pueda pedir
  a los relés que lo borren) y si ya se mostró la explicación del primer
  corazón.
- para cada semana del desafío de construcción que abre, los identificadores
  de las participaciones encontradas en las redes, para que su página las
  vuelva a mostrar antes de buscar.
- qué construcciones sabe este dispositivo que están en los relays de Nostr
  como notas de construcción (las suyas, en cuanto un relay aceptó la nota,
  y las de otros que abrió desde una), para poder compartirlas con un enlace
  corto.
- para cada construcción que empezó con **Construir aquí**, el mundo y el
  lugar que eligió, para que al publicarla quede allí.
- cuándo vio este dispositivo por primera vez cada construcción publicada
  (su id y la hora, como mucho 5000), para distinguir una construcción
  fechada antes que otra de una que estuvo aquí primero (**Construcciones
  parecidas publicadas antes** y la entrada de la 🔔 **… publicó una
  construcción con fecha anterior a la suya que se parece a ella**).
- de qué está hecha cada construcción publicada en este dispositivo, solo
  en cantidades (cuántos bloques y cuántos de cada tipo, por su hash de
  contenido, como mucho 2000), para comparar primero las construcciones
  que más pueden parecerse a la suya, sea cual sea su antigüedad.
- los identificadores y hashes de contenido de las construcciones de otras
  personas cuyos bytes aún no han llegado a este dispositivo, y desde cuándo
  (como mucho 500, cada uno durante 30 días), para que cada una pueda
  compararse con sus propias construcciones cuando lleguen sus bytes, incluso
  después de cerrar ForkBuild (la entrada de la 🔔 **… publicó una
  construcción que se parece a la suya**).
- para cada construcción empezada con una estructura prefabricada o como
  copia de otra, y para cada estructura prefabricada añadida, qué bloques
  eran y dónde estaban, para que al publicar se distingan los bloques que
  usted colocó de los de partida (solo se cuenta en qué rango caen).
- para cada identidad, las construcciones en las que un amigo le dio crédito
  mientras las construían juntos (**Construir conmigo**): el título de cada
  construcción, el nombre y la identidad de su autor, y cuándo, para
  **Construcciones que ayudó a hacer** en Mis mundos y en su propia página
  de constructor. Esta lista se guarda bajo la identidad que comparten sus
  dispositivos, y mientras otro dispositivo suyo esté conectado (un
  dispositivo autorizado de la misma identidad) los dos se pasan sus
  listas; nunca va al dispositivo de nadie más. Sus sellos en Inicio se
  calculan a partir de lo que ya
  aparece aquí y no se guardan.

Borrar los datos de este sitio en el navegador lo elimina todo, y no hay
ninguna otra copia ni forma de recuperarlo. Haga primero una copia de
seguridad con **Sus datos → Hacer copia de seguridad en un archivo**: el
archivo contiene todo lo anterior excepto qué nombre estaba
usando, cifrado con una frase de contraseña que usted elige, y se queda
donde usted lo ponga. ForkBuild nunca lo sube. **Compartir copia de
seguridad** le entrega el archivo a la app que elija en su dispositivo. Si
elige una carpeta de copias de seguridad, el navegador conserva el permiso
de ForkBuild para ella, y ForkBuild conserva la carpeta y, si usted lo
pide, una clave hecha a partir de su frase de contraseña de la copia de
seguridad que solo puede crear copias de seguridad (nunca abrirlas), en una
base de datos IndexedDB aparte, `forkbuild-backup`; cuándo y dónde hizo su
última copia de seguridad se guarda con el resto de los datos, pero se deja
fuera de las copias.

En el sitio oficial, el navegador también guarda los archivos propios de
ForkBuild (su código, su hoja de estilos, sus iconos y el idioma que usa) a
través del service worker del sitio, para que ForkBuild se abra sin conexión
y se pueda instalar como aplicación. Son los mismos archivos para todos y no
contienen nada suyo. Si las notificaciones en este dispositivo están
activadas se guarda con su configuración (consulte «Notificaciones en este
dispositivo» más abajo).

## Lo que pueden ver otras personas

- **Todo lo que publica** es público: su contenido, su título, su
  descripción y su licencia, y la clave pública de su identidad, que lo
  firma. Una vez que otras personas tienen una copia, no puede recuperarla. Cuando lo distribuye en Nostr o Arweave, su anuncio también enumera sus
  etiquetas (como `forkbuild-tag:<tag>`), para que cualquiera encuentre las
  construcciones con una etiqueta, como las participaciones del desafío de
  una semana.
  Cuando elige a dónde van sus construcciones, cada Publicar envía también la construcción allí; hasta entonces, Publicar no envía nada.
- **¿Quién puede encontrarla?** se pregunta antes de su primera publicación. Con **Todos**, cada construcción firmada que publique se envía además, completa, a los relés públicos de Nostr de **Configuración de red** como una nota de construcción (docs/Protocol.md, «Build notes», en inglés), con sus etiquetas y el lugar donde está en el Mundo, para que cualquiera que use ForkBuild la encuentre en Explorar, en el desafío y en el Mundo. La nota se firma con la clave portadora de este dispositivo, no con su identidad. Los relés guardan lo que reciben; una nota no se puede retirar. Con **Solo quien reciba mi enlace**, no se envía nada y la construcción viaja solo en su enlace. La elección se recuerda en este dispositivo y se puede cambiar en el mensaje que aparece al publicar.
- **Los corazones que da** son públicos: cada uno dice que su identidad ama
  esa construcción, o que ya no, con el nombre con el que entró, firmado con
  la clave de su identidad. Va a los pares conectados y a la red elegida para
  los corazones (Nostr si no la cambia), donde cualquiera puede leerlo, y a
  quien la construyó como notificación. Retirar un corazón envía un registro
  más nuevo; el anterior puede quedarse donde se envió, y en Nostr una
  solicitud de borrado es solo una solicitud.
- **Su hora, a los pares conectados.** Mientras está conectado, su
  dispositivo y cada par conectado se dicen qué marcan sus relojes (unas
  cuantas veces al conectarse y después una vez por minuto), para que los
  animales y los habitantes estén en el mismo sitio en todas las pantallas.
  Solo se envía la hora.
- **Los pares con los que se conecta** conocen la clave pública de su
  identidad y su dirección IP (una conexión directa la necesita; un relay
  TURN la oculta del par, pero no del relay). Los pares conectados pueden
  ver su avatar y su presencia según su opción de visibilidad, incluido qué
  vehículo conduce (su tipo y su id, enviados solo cuando se enviaría la
  presencia; dónde dejó un vehículo nunca se envía), y sus amigos pueden
  enviarle mensajes.
  También reciben los anuncios de Snapshots y de nombres de lugares que
  descubrió su dispositivo, así que se enteran de en qué regiones del Mundo
  buscó nombres de lugares (docs/AnnouncementIndex.md).
- **Los pares, para los Mundos que comparte.** **Compartir con pares**, en
  Explorar, ofrece uno de sus Mundos publicados a todas las personas
  con las que está conectado ahora y a cualquiera que se conecte después,
  incluidos los desconocidos de una sala: reciben su listado y pueden
  obtener el Mundo en sí desde su dispositivo mientras usted esté
  conectado. Los dispositivos de sus Amigos y Pares conocidos lo obtienen
  por su cuenta; los de cualquier otra persona, solo cuando hace clic en
  **Recuperar**. Un Mundo que solo **publica** nunca se le envía a nadie.
- **Amigos con los que pasea.** Cualquiera que abra un enlace **Pasear
  aquí conmigo** que usted creó, mientras funcione, recibe el Mundo en el
  que está (su publicación firmada y su construcción, como las lleva un
  enlace compartido) y su nombre visible, y se conecta con usted como un
  par conectado corriente: conoce su dirección IP y ve su avatar y su
  presencia según lo permita su configuración de visibilidad. Usted conoce
  las suyas del mismo modo, y el nombre con el que pasea.
- **Lo que dice en la Vista del mundo.** Una línea que dice con **Decir**
  se firma con la clave de su identidad y se envía a los pares conectados
  que pueden ver su avatar, según lo permita su **Visibilidad de la
  presencia**; si está oculta, la línea se queda en su pantalla. Se muestra
  unos segundos y se guarda un minuto en su registro, y nada la almacena,
  así que quien llegue después nunca la ve.
- **Amigos con los que construye.** Cualquiera que abra un enlace
  **Construir conmigo** que usted creó, mientras funcione, se conecta con
  usted del mismo modo y recibe su nombre visible, el título de la
  construcción y, en cuanto su Editor lo pide, la construcción misma;
  después, cada cambio que cualquiera de los dos haga en ella, adónde apunta
  su puntero y qué tiene seleccionado, mientras construyen juntos. Conserva
  su copia. Usted conoce del mismo modo su dirección IP, el nombre con el
  que construye y adónde apunta. Cada amigo cuyo cambio incorpora su
  construcción figura en ella, con el nombre con el que construyó y la clave
  pública de su identidad, y cuando usted la publica, ese crédito forma
  parte de su publicación firmada, que puede leer cualquiera que vea la
  construcción (la página que abre un enlace **Construir conmigo** lo dice
  antes de unirse). Mientras construyen juntos, la copia de cada uno sigue
  esa lista, así que cada amigo ve quién más figura en los créditos.
- **Cualquiera, mientras está en una sala pública.** Unirse a la sala
  pública (**Pares**) o a la sala de un Mundo (**Sala** en la Vista del
  mundo) muestra la clave pública de su identidad y el nombre visible que
  elija a cualquiera que abra esa sala. La sala de un Mundo también le dice
  qué Mundo tiene abierto. Su entrada dura hasta que sale, cierra la app
  (entonces, hasta 10 minutos más) o la tarjeta vence. No contiene ninguna
  dirección de red, pero cualquiera en la sala puede conectarse con usted,
  y un desconocido que se conecta es un par conectado común: conoce su
  dirección IP, ve su avatar y su presencia según lo permita su
  configuración de visibilidad, e **intercambia con usted anuncios de
  Snapshots y de nombres de lugares y metadatos de publicaciones,
  exactamente como cualquier par conectado**, antes de que lo Recuerde o se
  hagan amigos. El chat y la voz siguen requiriendo una amistad mutua.
  **Bloquear** en la sala oculta a alguien de sus listas de la sala y lo
  bloquea igual que en la página Pares (presencia, perfil, chat y
  solicitudes de amistad).

## Recuento de visitantes

Una vez al día, la primera vez que ForkBuild se abre en este dispositivo ese
día del calendario, el sitio oficial
(`https://bowo-prasetyo.github.io/forkbuild/`) carga una imagen diminuta de
GoatCounter (`forkbuild.goatcounter.com`), un contador que no usa cookies.
Esa solicitud es todo lo que envía:

- **Lo que recibe GoatCounter:** su dirección IP y el User-Agent de su
  navegador, como en cualquier solicitud web, más una ruta fija (`/`) y un
  número aleatorio que evita que la imagen quede en caché. No incluye
  ninguna página, construcción, mundo, identidad, referente ni nada que
  ForkBuild guarde, así que no puede saber qué hace en la aplicación, ni
  siquiera qué página abrió.
- **Lo que conserva:** solo totales: visitantes por hora y por día, y de qué
  navegadores, sistemas, países e idiomas llegaron, cada cosa contada por
  separado, de modo que no se pueden relacionar entre sí. Su política de
  privacidad (<https://www.goatcounter.com/help/privacy>) dice que nunca
  guarda direcciones IP ni el User-Agent completo: los mantiene en memoria
  hasta 8 horas, solo para reconocer una visita repetida, sin cookies.
- **Cualquiera puede ver los totales** en el panel público,
  <https://forkbuild.goatcounter.com/>.

El mismo contador también se entera de estos momentos al compartir una
construcción, cada uno como una solicitud de imagen más del mismo tipo, con
su propia ruta fija:

- `/e/share-link`: se copió o se compartió un enlace a una construcción con
  **Copiar enlace** o **Compartir…**;
- `/e/share-link-short`: ese enlace era corto (`/n/…`), contado además de
  `/e/share-link`, nunca en su lugar;
- `/e/opened-shared-link`: un enlace compartido abrió una construcción;
- `/e/remix-from-link`: una construcción abierta desde un enlace compartido
  se copió en el Editor (como mucho una vez por construcción cada vez que la
  aplicación está abierta).

También se entera, de la misma manera, cuando ForkBuild se instala como
aplicación (`/e/installed`).

También se entera, de la misma manera, de las construcciones insertadas en
páginas de otros sitios (consulte «Servidores que ForkBuild contacta» más
abajo):

- `/e/embed-code`: se copió el código para insertar de una construcción con
  **Insertar → Copiar código para insertar**;
- `/e/embed-view`: una construcción insertada se mostró en una página;
- `/e/embed-open`: una construcción insertada se abrió en ForkBuild desde
  esa página.

Y cuando alguien se une al desafío de construcción semanal (**Unirse al
desafío**, o el desafío en **Nuevo** del Editor): `/e/challenge-join`; y cuando alguien abre
la plaza del reto de una semana en la vista del mundo: `/e/plaza-visit`. Y cada vez que se abre la vista del mundo: `/e/world-visit`; y, una vez por visita, cuando allí se ve la construcción de otra persona (una que este dispositivo no publicó ni puede editar; las construcciones ya hechas alrededor de la plaza no cuentan): `/e/world-neighbour`. Y, como mucho una vez cada vez que se abre ForkBuild, cuando alguien sin nombre todavía pasea allí como invitado: `/e/guest-walk`; no se envía nada sobre por dónde paseó. Y, como mucho una vez cada vez que se abre ForkBuild, cuando se abre el Editor: `/e/editor-open`; cuando se abre en él una construcción ya hecha como copia suya desde un enlace de **Inicio** o de la página de un reto: `/e/starter-open`; y cuando hace allí un primer cambio: `/e/editor-edit`; y cuando pulsa **Seguir construyendo** en **Hola de nuevo**, en **Inicio**, para volver a su última construcción: `/e/keep-building`. Y, como mucho una vez cada vez que se abre ForkBuild, cuando pulsa **Publicar** (en la barra de herramientas o en la tarjeta de una construcción ya hecha), se publique después o no: `/e/publish-start`. Y, como mucho una vez cada vez que se abre ForkBuild, al hacer cada paso de la casa de **Probar ahora**: el techo (`/e/job-roof`), la chimenea (`/e/job-chimney`), el camino (`/e/job-path`) y el jardín (`/e/job-garden`); cuando aparece la tarjeta que dice que la construcción es suya, con su botón **Publicarla**, tras el último paso de la casa o su primer bloque propio en otra construcción ya hecha (`/e/job-publish-card`); y cuando cierra esa tarjeta con **Seguir construyendo** (`/e/job-card-hidden`). Ninguno dice qué construcción era ni qué se cambió. Y, como mucho una vez cada vez que se abre ForkBuild, cuando alguien usa uno de los sistemas secundarios: nada (`/e/swam`), atrapa un animal (`/e/animal-caught`), decora una construcción con uno (`/e/animal-decorated`), lleva algo, un animal o un vehículo guardado (`/e/inventory-used`), envía un mensaje de chat (`/e/chat-sent`), hace o contesta una llamada de voz (`/e/voice-call`) o se une a una sala pública (`/e/lobby-joined`). Ninguno dice qué se atrapó, dijo, llamó o a qué se unió. Y cuando alguien crea un enlace **Pasear aquí conmigo** en la vista del mundo: `/e/walk-link`; y cuando un amigo llega por uno: `/e/walk-joined`. Y cuando alguien crea un enlace **Construir conmigo** en el Editor: `/e/build-link`; y cuando un amigo se une por uno: `/e/build-joined`; y la primera vez que se publica una construcción que da crédito a los amigos que la construyeron juntos: `/e/publish-together`. Y cada vez que se publica una construcción: `/e/publish-found` si se envió a todos, o `/e/publish-link-only` si se quedó con su enlace. Y una vez por construcción, cuando una construcción pensada para todos no llegó a ningún relay, así que nadie más puede encontrarla todavía: `/e/publish-find-failed`.

Y la primera vez que se publica una construcción desde este navegador
(publicarla de nuevo más tarde no envía nada):

- su tamaño, como uno de cinco rangos de bloques colocados directamente, sin
  contar las estructuras: `/e/publish-bricks-0`, `/e/publish-bricks-1`
  (de 1 a 9), `/e/publish-bricks-10` (de 10 a 49), `/e/publish-bricks-50`
  (de 50 a 199) o `/e/publish-bricks-200` (200 o más). Nunca el número exacto;
- los mismos cinco rangos para los bloques que su autor colocó o cambió, sin
  los prefabricados con los que empezó o que se le añadieron: de
  `/e/publish-placed-0` a `/e/publish-placed-200`;
- `/e/second-build`, cuando es la segunda construcción publicada desde este
  navegador, lo que ocurre una sola vez;
- `/e/remix-published`, cuando es una copia de una construcción que este
  navegador no publicó.

Se calculan a partir de las construcciones que este navegador ha publicado,
que ya guarda (vea «Lo que se queda en su dispositivo»); para los bloques colocados, también una nota de los bloques con los que empezó cada construcción, guardada junto a ella en este dispositivo y nunca enviada.

Y cuando ForkBuild se abre desde un enlace de una de sus propias
publicaciones de lanzamiento, que termina en `?ref=` y el nombre del lugar
donde se publicó (`hn`, `producthunt`, `reddit`, `itch`, `nostr`, `steem`, `blurt`, `edu`, `gamejolt`, `indiedb`, `youtube`, `bilibili`, `zhihu`, `qiita`, `note`, `x`, `facebook` o `github`; cualquier otro valor se ignora): `/r/`
y ese nombre, como `/r/hn`, una vez. La aplicación quita luego `ref` de la
dirección, para que recargar o pasar la dirección no lo vuelva a enviar.
Esto indica qué publicaciones trajeron gente, y nada sobre quiénes son ni
qué hicieron.

Cada una envía solo su ruta y el número aleatorio: nunca el enlace, la
construcción, su título ni quién la hizo. Qué construcciones se abrieron
desde un enlace solo se guarda en la memoria de la página abierta, y se
olvida cuando se cierra.

Ninguna de estas solicitudes se envía nunca:

- cuando su navegador envía Global Privacy Control o Do Not Track;
- cuando desactiva **Sus datos → Recuento diario de visitantes → Contar
  este navegador** (la elección se guarda solo en este navegador);
- desde ninguna copia de ForkBuild servida desde otro lugar que no sea el
  sitio oficial, incluido `localhost`.

Una construcción insertada no puede leer la opción **Contar este
navegador**: no abre ningún almacenamiento, y los navegadores mantienen
aparte el almacenamiento de un sitio dentro de las páginas de otros sitios de
todos modos. Por eso `/e/embed-view` y `/e/embed-open` siguen solo las otras
dos reglas: nunca con Global Privacy Control o Do Not Track, y solo desde el
sitio oficial.

El código está en `core/app/VisitorCount.js`,
`core/app/LaunchChannel.js`, `application/settings/CountDailyVisit.js`,
`application/settings/CountLaunchChannel.js`,
`application/settings/FunnelEventCounter.js`, `ui/counterHit.js`,
`ui/start.js` y `ui/embed/embedBoot.js`.

## Servidores con los que se comunica ForkBuild

Cada script, estilo y fuente proviene del sitio desde el que se sirve la
app (consulte [docs/Deployment.md](../../Deployment.md), en inglés). Una
sola cosa empieza por su cuenta: unos 10 segundos después de abrir la app,
y cada pocos minutos mientras su pestaña está visible, lee los anuncios
nuevos de los relays de Nostr, el gateway de Arweave y los nodos de Steem y Blurt
configurados en **Configuración de red** (docs/AnnouncementIndex.md). Solo
lee anuncios (pequeños punteros y declaraciones firmadas), nunca contenido,
y no publica nada. Las notas de construcción, que llevan construcciones
enteras, solo se leen cuando abre Explorar, la página de un autor, el reto o
su plaza (vea la tabla). Todo lo demás ocurre solo cuando usa la función, y cada
servidor se puede cambiar en **Configuración de red**. Cada servidor ve su
dirección IP y lo que usted le pide.

La voz, cuando la activa en el Editor o en la vista del mundo, también descarga una sola vez su
modelo de voz desde Hugging Face y su motor de voz (WebAssembly) desde
jsDelivr; cada uno se rechaza si no es exactamente el archivo que ForkBuild
espera (el SHA-256 del motor y de cada archivo del modelo, en una versión
exacta del modelo, está fijado en la aplicación). Lo que dice se graba y se
entiende en su dispositivo, y nunca se envía a ninguna parte.

| Cuándo | Servidor (predeterminado) | Qué recibe |
| --- | --- | --- |
| Activa la voz en el Editor o en la vista del mundo (una vez, y de nuevo solo después de quitar sus archivos) | Hugging Face (`huggingface.co` y sus servidores de archivos), jsDelivr (`cdn.jsdelivr.net`) | solicitudes de los archivos del modelo de voz (`onnx-community/whisper-base`, una versión exacta) y del archivo WebAssembly del motor de voz (`onnxruntime-web`, una versión exacta); nunca nada de lo que dice |
| La aplicación se abre en el sitio oficial, como mucho una vez al día (consulte «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | una solicitud de imagen con una ruta fija, sin referente y sin cookie |
| En el sitio oficial, copia o comparte un enlace a una construcción, abre un enlace compartido o copia en el Editor una construcción abierta desde uno (consulte «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | una solicitud de imagen con una ruta fija que indica cuál de los tres momentos fue, sin referente y sin cookie |
| Instala ForkBuild desde el sitio oficial (consulte «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | una solicitud de imagen con la ruta fija `/e/installed`, sin referente y sin cookie |
| En el sitio oficial, copia el código para insertar de una construcción, o una construcción insertada se muestra o se abre en ForkBuild (consulte «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | una solicitud de imagen con una ruta fija que indica cuál de los tres casos fue, sin referente y sin cookie |
| En el sitio oficial, se une al desafío de construcción semanal o abre su plaza (vea «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | una solicitud de imagen con la ruta fija `/e/challenge-join` o `/e/plaza-visit`, sin referente y sin cookie |
| En el sitio oficial, abre la vista del mundo y allí se ve la construcción de otra persona (vea «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | una petición de imagen con la ruta fija `/e/world-visit`, y como mucho una con `/e/world-neighbour` por visita, sin referente ni cookie |
| En el sitio oficial, pasea por la vista del mundo antes de elegir un nombre (vea «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | como mucho una petición de imagen con la ruta fija `/e/guest-walk` cada vez que se abre ForkBuild, sin referente ni cookie |
| En el sitio oficial, abre el Editor, abre en él una construcción ya hecha desde **Inicio** o un reto, o hace allí un cambio (vea «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | como mucho una solicitud de imagen cada vez que se abre ForkBuild para cada caso, con su ruta fija (`/e/editor-open`, `/e/starter-open`, `/e/editor-edit`, `/e/keep-building`, `/e/publish-start`, `/e/job-roof`, `/e/job-chimney`, `/e/job-path`, `/e/job-garden`, `/e/job-publish-card`, `/e/job-card-hidden`), sin referente y sin cookie |
| En el sitio oficial, nada, atrapa un animal, decora una construcción con uno, lleva algo, envía un mensaje de chat, hace o contesta una llamada de voz o se une a una sala pública (vea «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | como mucho una petición de imagen por carga de página para cada uno, con su ruta fija (`/e/swam`, `/e/animal-caught`, `/e/animal-decorated`, `/e/inventory-used`, `/e/chat-sent`, `/e/voice-call`, `/e/lobby-joined`), sin referente ni cookie |
| En el sitio oficial, crea un enlace **Pasear aquí conmigo** o llega por uno (vea «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | una solicitud de imagen con la ruta fija `/e/walk-link` o `/e/walk-joined`, sin referente y sin cookie |
| En el sitio oficial, crea un enlace **Construir conmigo** o se une por uno (vea «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | una solicitud de imagen con la ruta fija `/e/build-link` o `/e/build-joined` (y `/e/publish-together` cuando una construcción hecha en conjunto se publica por primera vez dándoles crédito), sin referente y sin cookie |
| En el sitio oficial, publica una construcción por primera vez (vea «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | una solicitud de imagen con una ruta fija que indica su rango de bloques, y otra más si es una segunda construcción o un remix, sin referente y sin cookie |
| Abre el sitio oficial desde el enlace de una publicación de lanzamiento (`?ref=…`, vea «Recuento de visitantes») | GoatCounter (`forkbuild.goatcounter.com`) | una solicitud de imagen con la ruta fija `/r/<canal>`, sin referente y sin cookie |
| Se vuelve descubrible, o busca a alguien, en **Pares** | el servidor de encuentro (`forkbuild-rendezvous.prazjp.workers.dev`) | la clave pública de su identidad y una oferta de conexión, que se guardan como máximo 15 minutos; la identidad que busca; cuando se conecta con alguien que encontró, su respuesta de conexión (que muestra sus direcciones de red), que solo esa persona puede recoger |
| Se une a una sala pública, o mira una | el mismo servidor de encuentro | su tarjeta de sala firmada (clave pública, nombre visible, qué sala), que se guarda como máximo 15 minutos y se renueva mientras se queda; qué sala mira |
| Copia a otro dispositivo (**Sus datos** → **Copiar a otro dispositivo**) o abre su enlace en el otro dispositivo | el servidor de encuentro (`forkbuild-rendezvous.prazjp.workers.dev`) | una clave pública creada solo para esta copia (no la de su identidad) y una oferta de conexión, guardadas como máximo 10 minutos; desde el otro dispositivo, esa clave y su respuesta de conexión. Lo copiado va directamente entre los dispositivos, cifrado con una clave que solo tiene el código |
| Crea un enlace **Pasear aquí conmigo** en la vista del mundo, o abre uno | el servidor de encuentro (`forkbuild-rendezvous.prazjp.workers.dev`) | una clave pública creada solo para este enlace (no la de su identidad) y una oferta de conexión, cada una guardada como máximo 10 minutos y ofrecida de nuevo mientras el enlace funciona (como máximo 30 minutos) y tras cada amigo que se une; de un amigo, esa clave y su respuesta de conexión. El Mundo, ambos nombres y la invitación que conecta sus dos sesiones de pares van directamente entre sus dispositivos |
| Crea un enlace **Construir conmigo** en el Editor, o abre uno | el mismo servidor de encuentro | lo mismo que para **Pasear aquí conmigo**. El título de la construcción, ambos nombres, la invitación, la construcción y cada cambio en ella van directamente entre sus dispositivos |
| Se inicia una conexión entre pares | servidores STUN (`stun.l.google.com`) | nada más que una solicitud de su dirección IP pública |
| Inicia una conexión entre pares, si el servidor de encuentro ofrece un relay | `/turn-credentials` del servidor de encuentro, y luego su relay TURN (Cloudflare) | una solicitud de credenciales de relay de corta duración, como máximo una vez por hora aproximadamente; el tráfico retransmitido está cifrado de extremo a extremo por WebRTC |
| La app está abierta y su pestaña visible (sincronización de anuncios en segundo plano) | relays de Nostr (`relay.damus.io`), un gateway de Arweave (`arweave.net`), nodos de Steem (`api.steemit.com`), nodos de Blurt (`rpc.blurt.blog`) | consultas por las etiquetas de descubrimiento de ForkBuild: las etiquetas compartidas de Snapshots y de comentarios, y las regiones de nombres de lugares y las celdas del mapa que visitó |
| Abre Explorar o la página de un autor | relays de Nostr (`relay.damus.io`), un gateway de Arweave (`arweave.net`), nodos de Steem (`api.steemit.com`), nodos de Blurt (`rpc.blurt.blog`) | una consulta por la etiqueta compartida de publicaciones (`forkbuild-publication`); luego una solicitud del registro firmado de cada publicación recién anunciada, como máximo 20 por visita o por **Volver a buscar** |
| Abre el desafío de construcción de una semana (**Desafío**) | relés de Nostr (`relay.damus.io`), una pasarela de Arweave (`arweave.net`), nodos de Steem (`api.steemit.com`), nodos de Blurt (`rpc.blurt.blog`) | una consulta por la etiqueta de esa semana (`forkbuild-tag:<tag>`); después, una solicitud del registro firmado de cada participación anunciada nueva, como máximo 20 por visita o **Volver a buscar** |
| Publica una construcción habiendo elegido **Todos** en **¿Quién puede encontrarla?** | cada relé de Nostr de **Configuración de red** (`relay.damus.io`, `nos.lol`, `relay.primal.net`, `forkbuild-rendezvous.prazjp.workers.dev/relay`) | una nota de construcción: la propia construcción firmada, sus etiquetas y la ubicación firmada de quien la publica, firmada con la clave portadora de este dispositivo |
| Abre Explorar, la página de una persona, el desafío de una semana o su plaza | cada relé de Nostr de **Configuración de red** | una consulta de notas de construcción (`forkbuild-build`, o `forkbuild-tag:<tag>` de esa semana); cada nota nueva se comprueba y se abre en este dispositivo, como máximo 40 por visita |
| Distribuye o descubre publicaciones a través de Nostr | relays de Nostr (`relay.damus.io`) | los anuncios firmados que publica; sus consultas |
| Guarda u obtiene contenido en Arweave | un gateway de Arweave (`arweave.net`) | el contenido que publica; lo que obtiene |
| Obtiene contenido de IPFS | un gateway de IPFS (`ipfs.filebase.io`), o su propio nodo IPFS (`127.0.0.1:5001`) | lo que obtiene o agrega |
| Fija contenido con un servicio de pinning remoto (*experimental*) | el servicio que ingresa | el contenido, y el token que escribe, que solo se conserva hasta que cierre o recargue la página (nunca se guarda); la dirección del servicio y los nombres de campo se guardan en este dispositivo cuando los guarda en **Proveedor de contenido** |
| Guarda, anuncia o ancla en Steem, o descubre anuncios de Steem (*experimental*) | nodos de la API de Steem (`api.steemit.com`, luego `api.justyy.com`, luego `steemd.steemworld.org`); la firma pasa por la extensión Steem Keychain | el nombre de su cuenta de Steem; lo que publica (anuncios, contenido guardado, anclajes) es público en la cadena para siempre, y las ediciones dejan la versión anterior en su historial |
| Guarda, anuncia o ancla en Blurt, o descubre publicaciones de Blurt (*experimental*) | nodos de la API de Blurt (`rpc.blurt.blog`, luego `rpc.beblurt.com`, luego `rpc.drakernoise.com`); la firma pasa por la extensión Blurt Keychain (o WhaleVault) | el nombre de su cuenta de Blurt, y las cuentas cuyo historial de publicaciones se lee (las que sigue, y cada cuenta que este dispositivo vio publicar con las etiquetas de ForkBuild, recordadas en este dispositivo); lo que publica es público en la cadena para siempre, con su propia cuenta, y las ediciones dejan la versión anterior en su historial. Cada transacción paga una pequeña comisión en BLURT desde su cuenta |
| Distribuye en Blurt la Declaración firmada de una publicación (*experimental*) | el alojamiento de imágenes de Blurt (`img-upload.blurt.blog`), directamente o, cuando el navegador no puede alcanzarlo, a través del relé `/blurt-image` del servidor de encuentro, que no guarda nada | una imagen de 320×200 de la construcción para la vista previa de la publicación, firmada con su clave de publicación de Blurt |
| Distribuye en Steem la Declaración firmada de una publicación (*experimental*) | el alojamiento de imágenes de Steem (`steemitimages.com`), directamente o, cuando el navegador no puede alcanzarlo, a través del relé `/steem-image` del servidor de encuentro, que no guarda nada | una imagen de 320×200 de la construcción para la vista previa de la publicación, firmada con su clave de publicación de Steem |
| Alguien abre, o un sitio muestra la vista previa de, un enlace que lleva su construcción (`/b/…`) | el servidor de encuentro (`forkbuild-rendezvous.prazjp.workers.dev`) | el enlace, que contiene la construcción y su Declaración firmada; no guarda nada |
| Alguien abre, o un sitio muestra la vista previa de, un enlace corto a una construcción enviada a todos (`/n/…`) | el servidor de encuentro (`forkbuild-rendezvous.prazjp.workers.dev`), que pide a los relays de Nostr (`relay.damus.io`, `nos.lol`, `relay.primal.net`) la nota de la construcción | el enlace, que nombra la Publicación de la construcción; el servidor no guarda nada, y Cloudflare guarda en caché la página y la imagen de una construcción encontrada durante un día |
| Usted abre un enlace corto (`#/n/…`) | cada relay de Nostr en **Configuración de red** | una consulta por las notas de esa construcción (`forkbuild-build:<id>`); se abre en este dispositivo la más reciente que pasa la comprobación |
| Publica o descubre algo por Nostr con los relays predeterminados | el relay propio de ForkBuild en el servidor de encuentro (`forkbuild-rendezvous.prazjp.workers.dev/relay`), que lo pasa a `relay.damus.io`, `nos.lol` y `relay.primal.net` | los mismos eventos y consultas que reciben esos relays, y ningún otro: rechaza todo lo que no sea de ForkBuild y no guarda nada |
| Alguien abre una página con una construcción insertada (`embed.html#…`) | el sitio desde el que se sirve ForkBuild (`bowo-prasetyo.github.io`) | solicitudes de los archivos de la inserción, sin referente; nunca la construcción, que va en la parte de la dirección que los navegadores no envían |
| Un sitio o un editor pregunta cómo insertar un enlace `/b/…` (`/n/…`) (oEmbed) | el `/oembed` del servidor de encuentro (`forkbuild-rendezvous.prazjp.workers.dev`) | el enlace, que contiene la construcción y su Reclamación firmada; no guarda nada |
| Abre un enlace compartido a una publicación (`#/view/…`) | el nodo de Steem o Blurt, el gateway de Arweave o el gateway de IPFS que indica el enlace, y luego los sustratos de anuncio para encontrar su construcción | qué publicación, transacción o CID abre |
| Ancla o verifica evidencia en Bitcoin (*experimental*) | una API Esplora (`blockstream.info`) | la transacción que transmite o consulta |
| Verifica evidencia en Base (*experimental*) | un endpoint JSON-RPC de Base (`mainnet.base.org`) | la transacción que consulta |
| Conecta una billetera del navegador (*experimental*) | la extensión de billetera que elija | lo que le pida aprobar |

ForkBuild nunca envía su clave privada, su frase de contraseña ni sus
construcciones guardadas a ninguno de estos servidores.

**Un enlace que lleva su construcción** (creado con **Copiar enlace** o
**Compartir…** antes de distribuir una construcción) contiene su Mundo
compartido firmado y la construcción misma. Apunta al servidor de encuentro
(`forkbuild-rendezvous.prazjp.workers.dev/b/…`) para que las aplicaciones de
chat y las redes sociales puedan mostrar el título de la construcción y una
imagen de ella: abrir el enlace, o que un sitio muestre su vista previa, lo
envía, y con él la construcción, a ese servidor, que comprueba la firma,
dibuja la imagen, lleva a las personas a la aplicación (`#/s/…`, una parte de
la dirección que los navegadores nunca envían a un servidor) y no guarda
nada. Cloudflare, que opera el servidor, puede registrar las direcciones
solicitadas. Crear un enlace no contacta nada. Quien tenga el enlace puede
ver la construcción, su título, su descripción y el nombre del autor, y la
clave pública de su identidad, como con cualquier Mundo compartido que
distribuya.

**Un enlace corto** (ofrecido en su lugar cuando una construcción se envió
a todos; vea **¿Quién puede encontrarla?** más arriba) contiene solo el
identificador de la Publicación de la construcción (`forkbuild-rendezvous.prazjp.workers.dev/n/…`). Abrirlo, o
que un sitio muestre su vista previa, envía ese identificador al servidor
de encuentro, que pide a los relays públicos de Nostr la nota de la
construcción, la comprueba como comprueba un enlace que lleva su
construcción, dibuja la imagen, envía a la gente a la aplicación (`#/n/…`) y
no guarda nada; después la aplicación pide la nota a los relays por sí
misma. La construcción ya era pública en esos relays, y en eso se basa un
enlace corto: deja de funcionar si ningún relay guarda la nota. Las
construcciones que se quedan en su enlace nunca tienen uno.

**Una construcción insertada** (el código que copia **Insertar**: un
`<iframe>` de `embed.html#…` en el sitio desde el que se sirve ForkBuild)
lleva lo mismo: su Mundo compartido firmado y la construcción. La página
donde se pega carga la inserción desde ese sitio, que no se entera ni de la
construcción (va en la parte de la dirección que los navegadores nunca
envían a un servidor) ni de la página que la rodea (el marco no envía
referente). En el navegador del lector, la inserción comprueba la firma y la
construcción, la muestra y no guarda nada; no inicia ninguna de las
conexiones de la aplicación, así que no se contacta con pares, relés ni
otras redes. Cualquiera que pueda ver la página puede ver la construcción,
como con su enlace.

**Los relays se usan solo cuando hacen falta.** Una conexión siempre
intenta primero un camino directo, luego uno encontrado mediante STUN, y
recurre al relay TURN solo cuando ninguno funciona. Mientras espera en una
sala, las ofertas que su dispositivo tiene listas nunca piden credenciales
de relay, así que estar en una sala no gasta la cuota de relay que el
servidor de encuentro reparte cada mes; la persona que se conecta con
usted pide una, si la necesita.

## Notificaciones en este dispositivo

Si activa **Avisarme en este dispositivo** (en el panel 🔔), su dispositivo
muestra por sí mismo sus notificaciones nuevas mientras ForkBuild está
abierto en una pestaña en segundo plano o como aplicación instalada. No se
usa ningún servicio push y no se envía nada a ninguna parte para ello: la
página abierta entrega la notificación a su navegador, que la muestra a
través de su sistema operativo. El texto de la notificación (por ejemplo, el
título de una construcción y el nombre de quien la hizo) puede quedar
entonces en el historial de notificaciones de su dispositivo, como con
cualquier aplicación. Desactívelo en el mismo panel, o bloquee las
notificaciones de ForkBuild en la configuración del sitio del navegador.

## Si ejecuta su propia copia

Una implementación decide los valores predeterminados de arriba: su
servidor de encuentro (`peer/RendezvousConfig.js`), si ese servidor ofrece
un relay TURN (`server/rendezvous-worker/README.md`), y los demás valores
predeterminados de **Configuración de red**. El servidor de encuentro
predeterminado solo acepta el origen del sitio oficial, así que una copia
alojada en otro lugar necesita el suyo (consulte
[docs/Deployment.md](../../Deployment.md), en inglés). Si aloja ForkBuild
para otras personas, actualice esta página para nombrar sus servidores.

El recuento de visitantes solo funciona en el sitio oficial, así que una
copia alojada en otro lugar no cuenta nada. Para contar sus propios
visitantes, cambie las direcciones de `core/app/VisitorCount.js` y la entrada
`img-src` de la Content Security Policy de `index.html`.
