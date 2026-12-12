<!-- translation-of: docs/user/02-TheEditor.md source-hash: 97d2423119ec7afb -->
# 02 — El Editor

<!-- languages -->
[English](../02-TheEditor.md) · [العربية](../ar/02-TheEditor.md) · [Deutsch](../de/02-TheEditor.md) · **Español** · [Français](../fr/02-TheEditor.md) · [Bahasa Indonesia](../id/02-TheEditor.md) · [日本語](../ja/02-TheEditor.md) · [한국어](../ko/02-TheEditor.md) · [Português (Brasil)](../pt-BR/02-TheEditor.md) · [中文（简体）](../zh/02-TheEditor.md)
<!-- /languages -->

El Editor es donde construye. Esta guía cubre las herramientas, cómo
seleccionar y transformar bloques, y cómo organizar su construcción con
grupos.

## La disposición

![El Editor](../img/es/editor.jpg)
*La barra de herramientas arriba; a la izquierda, las herramientas, el nombre de la construcción, el panel Selección y la Biblioteca de construcción; en el centro, la vista 3D.*

```
┌─────────────────────────────────────────────────────────────┐
│ Barra: Guardar · Publicar · Nuevo · Exportar · Importar ·   │
│        Recientes · ⌨ Atajos                                 │
├──────────────────────┬──────────────────────────────────────┤
│ [Seleccionar|Colocar]│                                      │
│ Título constr.    ✎  │                                      │
│ Selección            │        Ventana gráfica 3D            │
│ Biblioteca de constr.│                                      │
│ [Bloques|Estructuras]│                                      │
│                      │                                      │
└──────────────────────┴──────────────────────────────────────┘
```

- **Barra de herramientas**: en un ordenador, primero **↶** y **↷**, que
  vuelven un paso atrás o adelante (una pantalla táctil los tiene en su
  barra táctil), luego **Guardar**, **Publicar** y **Nuevo**,
  luego **Archivo**, un menú con **Exportar**, **Modelo 3D** e **Importar**;
  volver a abrir construcciones recientes y abrir la superposición **⌨ Atajos**
  (también `?`).
- **Herramientas**: alterne entre **Seleccionar** (`1`) y **Colocar**
  (`2`). **Colocar** sigue resaltada mientras coloca un bloque o una
  estructura.
  Pulsar **Colocar** (o `2`) mientras coloca conserva lo que tiene en la
  mano.
  Se quedan arriba en la barra lateral mientras todo lo de debajo se
  desplaza.
- **Título de la construcción**: el nombre de la construcción abierta. Haga clic en
  **✎** para editar su título, su descripción y su licencia. Si está
  guardada o no se muestra en la barra de herramientas.
  Haga clic en el propio título (**▸**) para desplegar el mismo panel
  **Sobre esta construcción** que muestra la Vista del Mundo, con **Leer
  más** para una descripción larga; **▾** lo vuelve a plegar, y el Editor
  recuerda lo que eligió.
- **Selección**: solo muestra lo que puede actuar sobre su selección
  actual; consulte [El panel Selección](#el-panel-selección) más abajo.
  Mientras coloca, se aparta para que la Biblioteca de construcción quede
  primero.
- **Biblioteca de construcción**: un cuadro de búsqueda y dos pestañas.
  Escriba parte de un nombre, o diga con sus propias palabras lo que
  necesita: *cruzar el río* encuentra el Puente, *dormir* la Cama. Las
  palabras con las que se encuentra cada bloque y cada estructura vienen con
  la aplicación, así que no se envía nada a ninguna parte.
  Con el teclado, la flecha abajo desde el cuadro de búsqueda va al primer
  resultado, las flechas se mueven entre bloques o estructuras, y Intro
  elige uno, como un clic.
  Sus pestañas y su cuadro de búsqueda siguen a la vista mientras se
  desplaza por ella, y hacer clic en **Colocar** la sube arriba del todo.
  - **Bloques**: todo lo que puede colocar con la herramienta Colocar,
    como mosaicos en seis secciones (Básicos, Estructura, Techos y
    escaleras, Aberturas, Detalles, Naturaleza): cincuenta y nueve piezas,
    desde medios cubos, bloques redondos y troncos hasta tejados a dos aguas
    y cónicos, tejados a cuatro aguas que cubren una casa entera de una sola
    pieza (4x4, 4x6 y 6x6) y un tejado a dos aguas largo de 2x4, marcos de
    ventana y ventanas redondas, vallas, bancos, arbustos y pinos, muebles
    para las habitaciones en las que se entra (una mesa, una cama, un hogar
    y un estante, en Detalles) y un **Farol** que se enciende de noche en la Vista del
    mundo (vea [Día y noche](03-WorldView.md#día-y-noche)).
    Las piezas pequeñas se ven pequeñas en sus imágenes (un **Cubo** se ve
    más pequeño que un **Bloque 2x2**), y bajo cada nombre figura el tamaño
    de la pieza: ancho × fondo × alto en unidades de la cuadrícula (un
    **Medio cubo** mide 1×1×½).
    Haga clic en uno para seleccionarlo
    (y pasar a la herramienta Colocar); aparece entonces una muestra de
    **Color** para elegir su color: consulte
    [Colores de los bloques](#colores-de-los-bloques) más abajo.
    **Pendiente 45°**, **Pendiente suave 2x1**, **Escalera**, **Escalera
    ancha** y **Riostra diagonal 2x2** suben hacia un lado; gire uno dos veces (**R**, **R**) para orientarlo al revés. Una
    riostra diagonal y una copia girada 180° forman una cruz.
  - **Estructuras**: veintidós estructuras ya hechas en cinco categorías
    (residencial, agrícola, comercial, comunitaria, infraestructura) y tres
    construcciones más grandes de la categoría **destacados**, más
    sus propias **Mis estructuras**. Haga clic en una tarjeta para
    colocarla: consulte
    [Estructuras: componer, remezclar y su biblioteca personal](#estructuras-componer-remezclar-y-su-biblioteca-personal)
    más abajo.

### El panel Selección

El panel cambia según lo que tenga seleccionado, así que nunca muestra
botones que todavía no pueden hacer nada:

- **Nada seleccionado**: una breve sugerencia, **Seleccionar todo**,
  **Pegar** cuando haya copiado algo, y sus grupos (haga clic en uno para
  seleccionar sus bloques).
- **Bloques seleccionados**: cuántos hay, dónde están y las acciones de
  todos los días: una fila **Mover** (un paso a la **Izquierda**,
  **Derecha**, **Adelante**, **Atrás**, **Arriba** o **Abajo**, como las
  flechas y Re Pág/Av Pág), **Girar a la derecha ↻ / Girar a la izquierda ↺**,
  **Duplicar**, **Eliminar**, **Copiar**,
  **Pegar**, **Pintar selección**, **Enfocar** y **Deseleccionar**. Al
  seleccionar algo, la barra lateral desplaza esta tarjeta a la vista,
  incluso desde muy abajo en la Biblioteca de construcción. Las herramientas
  menos frecuentes están plegadas en tres secciones debajo: **Posición y
  rotación exactas**, **Alinear, distribuir, repetir** y **Grupos y
  plano**.
- **Una instancia de estructura seleccionada**: en su lugar, su propia
  tarjeta, con su posición, su rotación y sus acciones (consulte
  [Instancias de estructuras](#instancias-de-estructuras-una-referencia-viva)).

> **Consejo:** Presione `Ctrl/Cmd+K` en cualquier lugar para abrir la
> **Paleta de comandos**: una lista, con búsqueda, de todas las acciones
> de esta guía por su nombre o por las palabras que usaría: *color*
> encuentra **Pintar selección**, *música* el sonido, *cámara* **Ver toda
> la construcción**, y **Guardar**, **Publicar**, **Exportar** y las
> herramientas también están.

## Probar ahora: una casa por terminar

**Probar ahora**, en Inicio, abre una casa propia que no está terminada:
sus paredes están levantadas y su habitación amueblada, pero no tiene techo.
Una tarjeta en la parte superior de las herramientas le da la tarea, paso a
paso (**Paso 1 de 4**), cada uno con un botón que elige la pieza que hace
falta y cambia a Colocar:

1. **Ponerle techo**: haga clic en **Elegir el techo** (**Techo a cuatro
   aguas 6x6**) y luego en cualquier parte de la casa: el techo queda
   encima de las paredes.
2. **Una chimenea**: haga clic en **Elegir la chimenea** y luego en
   cualquier parte de la casa: atraviesa el techo sobre el hogar.
3. **Un camino hasta la puerta**: haga clic en **Elegir una piedra** y luego
   cuatro veces en cualquier parte de la casa: las piedras se alinean desde
   el umbral.
4. **Un jardín**: haga clic en **Elegir un arbusto** y ponga cuatro cosas
   alrededor de la casa, donde quiera. Arbustos, una valla, césped, una
   roca, un árbol o un farol de la Biblioteca de construcción cuentan todos.

Cada paso cuenta las piezas que agrega, en cualquier orden, y deshacer
retrocede un paso. Mientras la tarea está abierta, la tarjeta **Su primera
construcción** espera plegada, para que haya una sola guía a la vez. Cuando
termina los cuatro pasos, la tarjeta dice que la casa ya es suya, con
**Publicarla** (el mismo Publicar de la barra de herramientas, que también
puede usar en cualquier momento) y **Seguir construyendo**, que guarda la
tarjeta.

Cualquier otra construcción ya hecha (las tarjetas de Inicio, las ideas de un
reto o una que elija en **Nuevo** del Editor) se abre en cambio con una
tarjeta **Hágala suya**. Haga clic en **Elegir un árbol** (elige un árbol y
cambia a Colocar) y luego en el suelo junto a la construcción. En cuanto tenga
algo suyo, la tarjeta ofrece **Publicarla** de la misma manera. En un
teléfono, la tarjeta queda sobre la vista 3D, encima de los botones táctiles,
porque allí las herramientas están plegadas.

## Su primera construcción

La primera vez que abre el Editor en un dispositivo, una tarjeta **Su
primera construcción** aparece en la esquina inferior izquierda de la vista
3D (en un teléfono empieza plegada en un pequeño botón
**Primera construcción · 0/6** arriba a la izquierda, y mientras una casa de **Probar ahora** tiene su tarea abierta también espera plegada). Enumera seis pasos y
muestra una pista para el siguiente:

1. **Colocar un bloque**
2. **Apilar uno sobre otro**: coloque un bloque encima de otro.
3. **Agregar algo suyo**: ponga cinco piezas suyas, una a una. Una
   estructura agregada desde la Biblioteca de construcción no cuenta.
4. **Guardar su construcción**
5. **Publicar y compartir un enlace**: publique y luego use **Copiar
   enlace** o **Compartir…**.
6. **Entrar caminando**: haga clic en **Entrar caminando**, junto al enlace
   que muestra Publicar (o en la tarjeta), y entre por la puerta de su
   construcción en la Vista del mundo (vea
   [Entrar caminando](04-PublishingAndForking.md#entrar-caminando)).

Cada paso se marca cuando lo hace, en cualquier orden; deshacer y rehacer
no cuentan. Cuando los seis están hechos, la tarjeta lo celebra y ofrece
**Ver otras construcciones** o **Seguir construyendo**, y luego desaparece;
si ya estaba terminada antes de que entrar caminando fuera un paso, no
vuelve.
Mientras **Colocar** está activo, la tarjeta se reduce a la pista del
siguiente paso, para no estorbar lo que construye; **+** muestra todos los
pasos, y vuelve a abrirse entera cuando regresa a **Seleccionar**.
**–** la pliega en el botón pequeño; **Ocultar la guía** la oculta para
siempre en este dispositivo. Para traerla de vuelta, abra la paleta de
comandos (**Ctrl+K**) y ejecute **Guía de la primera construcción**. Un
dispositivo que ya tiene trabajo guardado empieza con la guía oculta.

## Las dos herramientas

### Herramienta Colocar (`2`)

Elija un bloque de la paleta, pase el cursor por la ventana gráfica y haga
clic para colocarlo. Si aún no eligió ningún bloque, Colocar empieza con un
**Cubo**, así que el primer clic siempre coloca algo. Un fantasma
translúcido muestra exactamente dónde quedará el bloque. Pase el cursor
sobre la cara de un bloque existente para apilarlo o unirlo. Un bloque
puesto encima de otro descansa sobre el bloque más alto que tiene debajo, no
dentro de él: un techo soltado en medio del suelo de una casa se apoya en
sus paredes, y una viga sobre dos postes, en los postes.

Solo un clic coloca: pulse y suelte sin moverse. Arrastrar para mirar
alrededor (con cualquier botón) mueve la cámara y no coloca nada, así que
Colocar puede seguir activo mientras gira la construcción para buscar el
siguiente sitio.

**Mayús+arrastrar** pone una fila: mantenga Mayús, pulse donde va el primer
bloque y arrastre por el suelo o por lo alto de un muro. Una vista previa muestra
la fila entera, borde con borde, con el color y el giro del bloque; suelte
para colocarla, como un solo paso para deshacer. La fila sigue la dirección
en la que arrastró más, a la altura del primer bloque. Si alguno de sus
sitios está ocupado, la vista previa está en rojo y no se coloca nada; **Escape**
descarta la fila mientras arrastra.

**Alt+clic** (Opción+clic en Mac) sobre un bloque de su construcción lo
toma: su tipo, color, giro e inclinación pasan a ser lo que coloca a
continuación, y se activa Colocar, así que el siguiente clic coloca otro
igual. También funciona desde Seleccionar, y sobre suelo vacío no toma nada.
En una pantalla táctil, mantenga en su lugar un dedo sobre el bloque medio
segundo.

Las teclas numéricas **3** a **9** guardan cada una un bloque que eligió
hace poco, como una barra rápida: el primer bloque que elija toma el 3, el
siguiente el 4, y así, y un bloque conserva su tecla mientras lo usa (un
octavo toma la tecla del que lleva más tiempo sin usarse). La tecla aparece
en la esquina de su casilla en la Biblioteca de construcción; púlsela para
elegir ese bloque, con Colocar activado. Este dispositivo las recuerda.

Un clic donde la vista previa está en rojo no coloca nada: el Editor dice
que hay algo en medio y suena un golpe suave y grave, para que sepa que
debe probar otro sitio o girar la pieza.

Mientras Colocar está activo, una etiqueta arriba a la izquierda de la
vista muestra lo que colocará un clic: su imagen, su nombre y, si es un
bloque, su color. Haga clic en ella para elegir otra cosa en la Biblioteca
de construcción (en un teléfono abre el cajón), o en **✕** para dejar de
colocar.

> **Consejo:** Presione **Escape** para volver a la herramienta
> Seleccionar.

### Herramienta Seleccionar (`1`)

Haga clic en los bloques para seleccionarlos y luego muévalos, gírelos o
elimínelos. Aquí es donde pasa la mayor parte del tiempo una vez que la
forma está esbozada.

## Seleccionar bloques

ForkBuild le da un control preciso sobre la selección:

| Acción | Resultado |
|---|---|
| **Clic** en un bloque | Lo selecciona (reemplaza la selección actual) |
| **Ctrl/Cmd + clic** | Agrega ese bloque a la selección o lo quita |
| **Mayús + clic** | Agrega ese bloque a la selección |
| **Mayús + arrastrar** | Dibuja un recuadro: selecciona todo lo que hay dentro |
| **Ctrl/Cmd + Mayús + arrastrar** | Selección con recuadro que se *agrega* a la selección actual |
| **Ctrl/Cmd + A** | Selecciona todos los bloques de la construcción |
| **Escape** | Borra la selección |

Una pulsación selecciona solo al soltar sin arrastrar. Girar o desplazar la
cámara arrastrando, empiece donde empiece, deja la selección como está; un
clic en el suelo vacío la borra.

> **Por qué importa:** Construir algo más grande que un solo bloque
> significa trabajar con *muchos* bloques a la vez. Aprenda pronto la
> selección con Mayús + arrastrar: es la forma más rápida de tomar una
> pared entera.

## Mover, girar y eliminar

Con uno o más bloques seleccionados:

| Tecla | Acción |
|---|---|
| **Flechas** | Desplazar a la izquierda, a la derecha, adelante o atrás |
| **RePág / AvPág** | Desplazar hacia arriba / hacia abajo |
| **R** | Girar 90° en sentido horario |
| **Mayús + R** | Girar 90° en sentido antihorario |
| **T** | Inclinar sobre la siguiente cara |
| **Mayús + T** | Inclinar al revés |
| **Supr / Retroceso** | Quitar los bloques seleccionados |

Cuando selecciona varios bloques, giran alrededor de su **centro común**,
así que toda una sección gira como una sola unidad.

**Arrastre un bloque seleccionado** para mover toda la selección por el
suelo, ajustada a la cuadrícula, como hace el cuadrado central del gizmo, en un
solo paso; un movimiento que caería sobre otro bloque vuelve atrás. Un clic sobre él sin arrastrar selecciona solo ese bloque, y
arrastrar en cualquier otro sitio gira la cámara.

**T** tumba cada bloque seleccionado sobre su siguiente cara, donde está:
un poste queda acostado como una viga, un muro se vuelve suelo, una
pendiente se da la vuelta como un voladizo. Cada bloque conserva la altura
de su base, y la inclinación se deshace en un paso. Con cuatro pulsaciones
el bloque vuelve a estar de pie. Mientras coloca, **T** inclina en cambio
el bloque que va a colocar. Una estructura colocada gira, pero no se
inclina. Las versiones anteriores de ForkBuild (1.3.0 y previas) muestran
de pie los bloques inclinados.

## Colores de los bloques

Cada tipo de bloque tiene su propio color predeterminado, pero usted puede
elegir el suyo:

- **Antes de colocar**: cuando hay un bloque seleccionado en la pestaña
  **Bloques** de la Biblioteca de construcción, haga clic en su muestra de
  **Color de los bloques nuevos** y elija un color. Todos los bloques que coloque a partir de
  entonces lo usan, y el fantasma de colocación lo muestra de antemano.
  Elegir otro tipo de bloque vuelve al color predeterminado de ese tipo
  hasta que elija uno de nuevo.
- **Después de colocar**: seleccione uno o más bloques y use la muestra de
  **Pintar selección** de la sección **Selección** para cambiarles el color
  a todos a la vez. Se abre con el color de los bloques, y el color del
  pueblo que tienen queda marcado. Mientras hay bloques seleccionados, el
  color de los bloques nuevos de la biblioteca se aparta, así que los
  colores a la vista son los que los pintan; un bloque seleccionado lleva un
  contorno azul y conserva su propio color, para que vea lo que eligió. Cada cambio se puede deshacer (`Ctrl/Cmd+Z`) como cualquier otra
  edición. La muestra no se ofrece cuando la selección es una instancia de
  estructura: en ese caso, edite la construcción propia de la estructura
  (consulte
  [Instancias de estructuras](#instancias-de-estructuras-una-referencia-viva)
  más abajo).

Junto a cada muestra de **Color** hay una fila de **colores del pueblo**
(yeso, piedra, ladrillo, rojo teja, roble, hoja, cielo y más) que combinan
bien: un clic elige uno, para los siguientes bloques o para la selección.
La muestra sigue permitiendo elegir cualquier color.

El color de un bloque se guarda con su construcción y viaja con ella cuando la
publica o la comparte.

## Transformaciones precisas: valores numéricos, alineación y repetición

Las secciones plegadas del panel Selección le dan formas más exactas de
mover una selección, además del gizmo y las teclas de arriba:

- **Posición y rotación exactas**: escriba valores exactos de X/Y/Z/Rotación
  en lugar de arrastrar. Elija **Absoluto** (los valores son un objetivo
  para el pivote o la orientación de la selección) o **Desplazamiento**
  (los valores se suman como diferencia) y luego presione **Aplicar** (o
  `Enter` en un campo). Un campo vacío significa “dejar esto como está”,
  nunca cero. **Restablecer campos** vacía los campos sin tocar la
  selección.
- **Alineación y distribución** (en **Alinear, distribuir, repetir**):
  nueve botones para alinear los bordes o los centros de toda la selección
  en un eje del mundo (Izquierda/Centro/Derecha, Abajo/Centro/Arriba,
  Frente/Centro/Atrás), más tres para repartirla de forma pareja
  (Distribuir X/Y/Z). Alinear requiere **2 o más bloques** seleccionados;
  distribuir requiere **3 o más**.
- **Repetir** (también en **Alinear, distribuir, repetir**): crea **N**
  copias más de la selección, espaciadas de forma pareja a lo largo de un
  eje. Si alguna copia chocara con algo, no se crea ninguna.

Cada una de estas acciones es **un solo paso de deshacer**, exactamente
igual que arrastrar el gizmo o desplazar con el teclado: consulte la
[Referencia de controles](ControlsReference.md#transformar--panel-numérico-solo-en-el-editor)
para ver el comportamiento completo, campo por campo.

El botón **Enfocar** del panel Selección encuadra la cámara en los bloques
seleccionados sin cambiar nada.

> **Las colisiones se bloquean.** Arrastrar el gizmo o desplazar con el
> teclado compara el resultado con todos los bloques que están fuera de la
> selección. Si al soltar algún miembro quedara encima de uno de ellos, se
> cancela todo el movimiento en lugar de confirmarse: todos los bloques de
> la selección vuelven exactamente adonde empezaron, sin una nueva entrada
> de deshacer. Reorganizar bloques *dentro* de su propia selección (como
> intercambiar el lugar de dos bloques con una rotación) nunca se trata
> como una colisión.

## Copiar, pegar y duplicar

| Tecla | Acción |
|---|---|
| **Ctrl/Cmd + C** | Copiar los bloques seleccionados |
| **Ctrl/Cmd + V** | Pegarlos (un poco desplazados para que se vean) |
| **Ctrl/Cmd + D** | Duplicar la selección en su lugar: copiar y pegar en un solo paso |

Copiar y pegar es ideal para elementos que se repiten: construya una
ventana y luego cópiela y péguela a lo largo de una fachada. **Duplicar**
hace lo mismo en un solo gesto y un solo paso de deshacer, y no toca su
portapapeles: un Ctrl+C anterior sigue ahí para pegarlo después de
duplicar otra cosa. El duplicado pasa a ser su nueva selección, así que el
flujo natural es seleccionar → duplicar → arrastrarlo o desplazarlo a su
lugar. Duplicar funciona con cualquier selección: bloques sueltos, un
grupo completo o una sola
[instancia de estructura](#instancias-de-estructuras-una-referencia-viva).

## Deshacer y rehacer

Cada cambio queda registrado, así que siempre puede volver atrás:

| Tecla | Acción |
|---|---|
| **Ctrl/Cmd + Z** | Deshacer la última acción |
| **Ctrl/Cmd + Y** *(o Ctrl/Cmd+Mayús+Z)* | Rehacerla |

En un ordenador, **Deshacer** y **Rehacer** son también los primeros
botones de la barra de herramientas; cada uno dice qué paso deshace.

Mover diez bloques cuenta como **un** paso de deshacer, así que deshacer
sigue siendo manejable incluso en construcciones grandes.

Mientras construyen juntos (**Construir conmigo**, más abajo), Deshacer solo
retira sus propios pasos, nunca los de un amigo, y en todas las pantallas a la
vez; Rehacer los vuelve a poner. Si desde entonces un amigo ha cambiado lo que
hizo su paso (por ejemplo, eliminó el bloque que usted colocó), ese paso se
omite y el Editor se lo indica. Cuando alguien se une, el Deshacer de todos
vuelve a empezar desde ahí: el recién llegado nunca tuvo los pasos hechos
antes.

## Grupos

Los grupos le permiten nombrar y reutilizar conjuntos de bloques, como
“Techo” o “Ventanas”.

**Crear un grupo:**
1. Seleccione algunos bloques.
2. Abra la sección **Grupos y plano** del panel Selección y haga clic en
   **Grupo nuevo**. Un campo pide su nombre y sugiere uno (*Grupo 1*);
   escriba el suyo y pulse **Crear grupo** o `Intro`. El grupo nuevo queda
   seleccionado, listo para los botones de abajo.

**Usar un grupo:** haga clic en el nombre de un grupo en la lista para
seleccionarlo (con sus bloques): la lista está en el panel Selección cuando
no hay nada seleccionado, y en **Grupos y plano** en los demás casos. Estos
botones actúan sobre el grupo que esté seleccionado:

| Botón | Qué hace |
|---|---|
| **Cambiar nombre del grupo** | Cambia el nombre del grupo, en el mismo campo (o con doble clic en su nombre en la lista) |
| **Duplicar grupo** | Copia el grupo entero *y* sus bloques |
| **Eliminar grupo** | Elimina el grupo (los bloques en sí se conservan) |
| **Agregar al grupo** | Agrega su selección actual al grupo |
| **Quitar del grupo** | Quita su selección actual del grupo |

> **Conviene saberlo:** Seleccionar un grupo solo selecciona sus bloques:
> nunca cambia el grupo. Y eliminar un grupo solo quita la *etiqueta*, no
> los bloques que contiene.

## Estructuras: componer, remezclar y su biblioteca personal

La pestaña **Estructuras** de la Biblioteca de construcción (consulte
[La disposición](#la-disposición) arriba) le ofrece veintidós estructuras ya
hechas (casas, graneros, un pozo, un mercado, un molino, un puente y más,
en cinco categorías) y tres construcciones más grandes de la categoría **destacados** (un
castillo, una isla del puerto y una plaza del pueblo), además de **Mis
estructuras**, su propia colección
personal de todo lo que haya guardado de una construcción. Hay tres cosas
distintas que puede hacer con cualquiera de ellas, y cada una importa por
razones distintas:

- **Colocar** (haga clic en la tarjeta): copia los bloques de la
  estructura directamente en la construcción en la que ya está trabajando,
  para que pase a formar parte de una construcción más grande. Es la
  acción de todos los días.
- **Remezclar como construcción nueva** (en el menú **⋮** de la tarjeta):
  empieza una construcción completamente nueva e independiente que comienza
  como una copia exacta de esa estructura.
- **Remezclar a Mis estructuras** (solo tarjetas integradas, en el menú
  **⋮**): agrega la estructura a sus propias **Mis estructuras**, sin
  ninguna construcción de por medio. Consulte
  [Mis estructuras](#mis-estructuras-su-biblioteca-personal-de-planos) más
  abajo.
- **Información** (en el menú **⋮** de la tarjeta): una vista de solo
  lectura del nombre, la categoría, el número de bloques, la superficie,
  la altura, el origen y la descripción de una estructura.
- Coloque una **construcción guardada** propia como **instancia de
  estructura** (una referencia viva y reutilizable, en lugar de una copia)
  desde el menú desplegable **Recientes** de la barra de herramientas, no
  desde la Biblioteca de construcción. Consulte
  [Instancias de estructuras](#instancias-de-estructuras-una-referencia-viva)
  más abajo.

### Colocar una estructura en su construcción

Haga clic en cualquier tarjeta de la pestaña **Estructuras** (una
integrada o una de sus propias **Mis estructuras**) y aparece una vista
previa fantasma translúcida de toda la estructura, que sigue a su puntero
sobre el suelo, exactamente como al colocar un solo bloque:

1. Mueva el puntero para ubicar el fantasma.
2. Presione `R` / `Mayús+R` para girarlo en pasos de 90°.
3. Haga clic para colocarla: todos los bloques de la estructura se agregan
   a su construcción como un solo **paso de deshacer**. La estructura sigue
   en la mano, con el mismo giro, así que cada clic más coloca otra. Una
   posición ocupada tiñe el fantasma de rojo; un clic allí no coloca nada y
   el Editor avisa que hay algo en medio.
4. `Escape` (o la herramienta Seleccionar, o **Cancelar** en una pantalla
   táctil) deja de colocar: no se agrega nada más y queda activa la
   herramienta Seleccionar.

Apunte a la parte de arriba de un bloque y la estructura irá allí, apoyada
en el bloque más alto que tenga debajo: un cobertizo sobre una terraza, una
chimenea sobre un tejado, igual que un bloque ancho se apoya en sus
paredes. Si apunta al suelo, o al costado de un bloque, queda sobre el
suelo.

Los bloques que obtiene son bloques comunes de su construcción desde el
momento en que se colocan: no se distinguen de nada que haya colocado a
mano, y puede editarlos, seleccionarlos, agruparlos o eliminarlos como
cualquier otra cosa. Colocar varias estructuras es una forma rápida de
armar una escena: haga clic en Casa y colóquela; haga clic en Granero y
colóquelo al lado; haga clic en Pozo y colóquelo en el patio.

### Remezclar una estructura como construcción nueva

Abra el menú **⋮** de una tarjeta y haga clic en **Remezclar como construcción
nueva** para empezar una construcción completamente nueva y propia que
comienza como una copia exacta de esa estructura: exactamente los mismos
bloques, editables con todas las herramientas de esta guía, en un
construcción propia en lugar de mezclados con lo que tenga abierto en ese
momento. Remezclar nunca cambia la copia de la biblioteca: remezcle Casa
diez veces y cada una será su propia construcción independiente desde el
momento en que haga clic en Remezclar.

### Mis estructuras: su biblioteca personal de planos

¿Construyó algo que vale la pena reutilizar? Seleccione los bloques que lo
forman (un edificio entero o solo una sección) y haga clic en **Crear
plano**: está en la sección **Grupos y plano** del panel Selección cuando
tiene bloques seleccionados, y en la Paleta de comandos (`Ctrl/Cmd+K`) en
cualquier caso. Un pequeño diálogo le pide un **nombre**, una
**categoría** y una **descripción** opcional, con una vista previa en vivo
de lo que está por guardar; haga clic en **Crear plano** y se normaliza
respecto de su propio origen local y se guarda de inmediato en **Mis
estructuras**, una nueva sección al final de la pestaña Estructuras, justo
debajo de las categorías integradas.

Hay una segunda forma de que una estructura termine en Mis estructuras,
sin nada que seleccionar ni construir antes: abra el menú **⋮** de
cualquier tarjeta **integrada** y haga clic en **Remezclar a Mis
estructuras**. Se agrega exactamente como ya está (no se crea ningún
construcción ni se extrae nada), así que queda lista para cambiarle el
nombre, exportarla o colocarla de inmediato, como cualquier otra entrada
de su biblioteca.

Una estructura de **Mis estructuras** funciona exactamente como una
integrada (haga clic para colocarla en su construcción actual, o use
Remezclar como construcción nueva), con dos acciones adicionales en su menú
**⋮**:

| Acción | Qué hace |
|---|---|
| **Cambiar nombre** | Cambia su nombre (su categoría y su descripción quedan como están) |
| **Quitar** | La elimina de su biblioteca; **Deshacer**, que aparece unos segundos arriba en la biblioteca, la devuelve |

**Mis estructuras** solo guarda la *estructura en sí*: un nombre y un
conjunto de bloques. Quitar una nunca afecta nada de lo que ya construyó
con ella: cada lugar donde ya la colocó o la remezcló conserva esos bloques
exactamente como están. Y nunca se edita en su lugar: si quiere cambiar lo
que construye una estructura guardada, colóquela en una construcción, edite
esa construcción y luego use **Crear plano** de nuevo (si quiere, con un
nombre nuevo, como “Granja de lujo”: pasa a ser su propia entrada aparte
en Mis estructuras, no un reemplazo de la original).

> **Conviene saberlo:** Mis estructuras vive en este dispositivo. No está
> vinculada a su identidad ni se sincroniza automáticamente con ningún
> lugar: consulte
> [Compartir planos](#compartir-planos-exportar-e-importar) más abajo para
> saber cómo llevar una a otro dispositivo o dársela a otra persona.

### Compartir planos: exportar e importar

Cualquier estructura (una integrada o una de las suyas) puede salir del
dispositivo donde está como un archivo portátil, sin llegar a formar parte
nunca del Mundo compartido publicado:

- **Exportar plano** (en el menú **⋮** de cualquier tarjeta) la descarga
  como un pequeño archivo JSON: una instantánea autónoma del nombre, la
  categoría, las etiquetas, la descripción y los bloques de esa
  estructura.
- **Importar plano** (botón junto al título **Mis estructuras**) lee un
  archivo de plano y lo agrega a sus propias Mis estructuras como una
  entrada nueva e independiente: una copia nueva con su propia identidad,
  nunca vinculada al lugar de donde vino. Importar el mismo archivo dos
  veces le da dos entradas separadas, no una que sobrescribe en silencio a
  la otra. Un archivo mal formado o no reconocido se rechaza con una
  explicación, en lugar de producir en silencio algo roto.

Así es como le pasa una construcción a un amigo, o lleva sus propias
estructuras entre sus dispositivos: exporte en un lado, envíe el archivo
como quiera e impórtelo en el otro.

**Exportar todo** (junto a **Importar plano**, cuando tiene estructuras
propias) descarga todas las estructuras de Mis estructuras en un solo
archivo, cada una con sus atribuciones y sus declaraciones de linaje.
**Importar plano** también lee ese archivo, y omite cualquier diseño que
ya esté en Mis estructuras, así que importarlo dos veces no le da
duplicados. Para conservar también una copia de todo lo demás, use
[Sus datos](13-YourData.md).

### Declarar la autoría

Una estructura con una identidad de plano (la mayoría de las guardadas
tienen una) también puede llevar una **Atribución de la comunidad**: un
registro firmado de quién afirma haberla diseñado. Abra el panel
**Información** de la estructura desde su tarjeta y encontrará:

- **Declarar autoría**: firma, con su identidad actual, una declaración de
  que usted es uno de sus autores. Varias personas pueden declarar cada una
  el mismo diseño de forma independiente; la declaración de nadie
  prevalece sobre la de otro ni la reemplaza.
- **Exportar atribución** / **Publicar en la red**: una vez que la haya
  declarado, comparta esa declaración como archivo o anúnciela a sus pares
  conectados.
  Después de **Publicar en la red**, el panel ofrece **Distribuir**, que
  lleva la declaración también a redes descentralizadas (consulte
  [Distribución](Distribution.md)).
- **Volver a firmar para este diseño**: las declaraciones hechas antes del
  28 de septiembre de 2026 usaban un tipo más antiguo de huella de diseño
  que otro diseño puede copiar, así que ya no cuentan, y el panel dice
  cuántas hay. Si una de ellas es suya y este realmente es su diseño, este
  botón vuelve a firmar su declaración. Revise primero el diseño: el botón
  aparece para cualquier diseño que comparta la huella antigua.

Esto es opcional, y totalmente aparte de colocar, remezclar o compartir la
estructura en sí: existe para las situaciones en que quiere asociar su
nombre a un diseño de una forma que otras personas puedan verificar de
manera independiente, no solo creer. Consulte
[Registros firmados y evidencia externa](09-PublicationsAndEvidence.md) para
saber qué pasa con una declaración una vez publicada, y cómo asociarle
evidencia externa independiente.

## Instancias de estructuras: una referencia viva

Colocar (arriba) copia los bloques de una estructura en su construcción una
sola vez. A veces lo que quiere, en cambio, es una copia **viva** de algo
que ya construyó (cualquier construcción guardada, no solo algo de su
biblioteca) que se mantenga sincronizada con su origen cada vez que la
mira. Eso es una **instancia de estructura**: hace referencia a la construcción
de origen en lugar de copiar sus bloques, así que editar el origen más
adelante actualiza automáticamente todas sus instancias.

1. Abra el menú desplegable **Recientes** de la barra de herramientas.
   (Aparece cuando guardó al menos una construcción).
2. Junto a cualquier construcción guardada, haga clic en **Colocar**. Hacer
   clic en el nombre de la construcción, en cambio, la abre y reemplaza lo que
   tiene abierto.
3. Pase el cursor por el suelo, presione `R` para girar y haga clic para
   colocarlo, exactamente como al colocar un bloque.

Una instancia es una *referencia* viva a esa construcción, no una copia de
sus bloques: la misma construcción se puede colocar cualquier cantidad de
veces, y editar más adelante los bloques de la construcción de origen actualiza
todas sus instancias. Seleccione una instancia con la herramienta
Seleccionar (`1`) y la barra lateral muestra:

| Control | Qué hace |
|---|---|
| Arrastrar en la ventana gráfica, o el [gizmo](InteractiveTransformGizmo.md) | Mover / girar, igual que un bloque |
| Flechas / RePág / AvPág | Desplazar |
| **Campos X / Z / Rotación °, luego Aplicar** | Fijar una posición y una orientación exactas: la elevación (Y del suelo) siempre sigue el terreno y no es un objetivo que usted fije |
| **Girar a la derecha ↻ / Girar a la izquierda ↺** | Girar exactamente 90° |
| **Duplicar** (`Ctrl/Cmd+D`) | Colocar otra instancia de la misma estructura |
| **Eliminar** | Quitar esta instancia: la construcción de origen no se toca |
| **Editar construcción de origen** | Abrir la construcción referenciada en sí, para cambiar cómo se ven todas sus instancias |

**Girar a la derecha ↻ / Girar a la izquierda ↺**, `R` y el campo **Rotación °** solo giran una instancia
donde cabe: un giro que la haría chocar con algo la deja como estaba, con un
sonido y un mensaje que lo dicen. (El gizmo muestra en rojo un giro
bloqueado y lo deshace.)

Editar el *contenido* de una estructura colocada siempre se hace editando
su construcción de origen: no hay forma de editar directamente los bloques de
una instancia, y eso es justamente lo que mantiene sincronizadas todas sus
instancias.

## Propiedades de la construcción

Cada construcción tiene un **título**, una **descripción** opcional, una
**licencia** y una opción **Quién puede colocarlo en el Mundo**:
configúrelos en el diálogo **Propiedades de la construcción**, que se abre con
el botón **✎** junto al título de la construcción, arriba en la barra lateral
del Editor (en la Vista del mundo, es el botón **Editar metadatos**). Un
construcción nueva empieza sin licencia, lo que significa que nadie más puede
remezclarla hasta que usted elija una. La descripción aparece como un
fragmento en su tarjeta de **Explorar** y también se puede buscar allí; la
licencia controla si otras personas pueden remezclarla, y cómo. Consulte
[Publicar y remezclar](04-PublishingAndForking.md) para saber qué significa
cada licencia.

Los botones **Sugerir un título** y **Sugerir una descripción** debajo del
título ofrecen ideas hechas con los bloques de la construcción: sus
estructuras de la Biblioteca de construcción, sus partes y colores
principales y, en una remezcla, lo que agregó a la construcción de la que
viene (*Molino y granero con Granero*). Presione **Sugerir un título** otra
vez para la siguiente idea. Una descripción sugerida llena una vacía, o va
después de lo que escribió. Son solo sugerencias, calculadas en su
dispositivo; cámbielas como quiera.

Una descripción larga se lee mejor con un poco de formato, que muestran el
panel de información de la construcción, el explorador de lugares de la Vista del
mundo y las publicaciones en Steem y Blurt:

| Escriba | Para obtener |
|---|---|
| una línea en blanco | un párrafo nuevo (un salto de línea simple sigue siendo un salto de línea) |
| `## Materiales` al principio de una línea | un título |
| `- ` (o `* `) al principio de una línea | un elemento de lista |
| `**palabra**` | **negrita** |
| `*palabra*` | *cursiva* |
| `\*`, `\#`, `\-` | el carácter mismo |

Nada más es formato: los enlaces, las imágenes y el HTML quedan como texto
simple. Las tarjetas de **Explorar** muestran las palabras de la descripción en una
línea, sin formato.

Las **etiquetas** dicen qué es la construcción, como `japones templo
jardin`: hasta 5, separadas por espacios o comas, hechas de minúsculas,
dígitos y guiones (los acentos se quitan, así `café` queda `cafe`). Si una
construcción no tiene, el diálogo llena el campo con sugerencias a partir
del título y la descripción, que puede conservar, cambiar o borrar; los
botones bajo el campo añaden otras sugerencias. Una remezcla conserva sus
etiquetas. Una publicación en Blurt las muestra después de las de ForkBuild,
para que quien explore Blurt por etiquetas encuentre su construcción.

## Sonido

Cada cambio que hace tiene su propio sonido breve, así que puede oír lo
que pasó sin mirar: un chasquido cuando se coloca un bloque o una
estructura, un pop cuando se quita uno, un tic para un movimiento y un
doble tic para un giro, una ráfaga rápida de pitidos al pegar o duplicar,
un tintineo brillante para un color nuevo, dos notas al agrupar, una
campana al nombrar un lugar, un pitido descendente para deshacer y uno
ascendente para rehacer, y un pequeño acorde al guardar. Los cambios que
hace un colaborador en la misma construcción son silenciosos.

Active o desactive el sonido con el botón **Sonido**, arriba a la derecha
de la vista, o presionando `M` (aparece en la superposición Atajos de
teclado, `?`); el control deslizante de al lado ajusta el volumen. Es la
misma configuración que la de la Vista del mundo, y se recuerda en este
dispositivo. El sonido empieza con su primer clic o la primera tecla que
presione, como exigen los navegadores.

En un teléfono o una pantalla táctil, el sonido es el pequeño botón 🔊 junto
a **Ver por dentro** y **Voz**, para que no tape su construcción: tóquelo
para ver los botones de sonido y música, y use los botones de volumen del
propio dispositivo para el volumen.

Mientras construye suena una música suave, algo más animada que la de la Vista del mundo. El botón **♪ Música** junto al control la activa o desactiva; es la misma elección que en la Vista del mundo.

## Guardar, publicar, empezar de nuevo

- **Guardar** (`Ctrl+S`): conserva su trabajo en este dispositivo. Hasta
  que una construcción se guarda por primera vez, la barra de herramientas
  dice **Aún sin guardar**.
- **Publicar**: lo comparte con todos (consulte
  [Publicar y remezclar](04-PublishingAndForking.md)). Publicar también la
  guarda. A una construcción empezada a partir de una ya hecha que todavía
  no tiene nada suyo se le pregunta una vez: **Seguir construyendo** o
  **Publicar de todos modos**. El mensaje que sigue es una sola barra:
  **Entrar caminando** y **Copiar enlace**, con **Más formas de compartir**,
  que reúne el enlace en sí, **Guardar imagen**,
  **Hacer un video** e **Insertar**. Un
  recordatorio para añadir una frase de contraseña a la identidad con la que
  publicó espera a su próxima publicación cuando esa identidad se acaba de
  crear.
- **Nuevo**: empiece algo nuevo: un **Terreno vacío**, o una de las
  construcciones ya hechas (un castillo, una isla del puerto, una plaza del
  pueblo, una casa, un molino y un puente) como su propia copia, vista
  entera. Si lo que tiene abierto tiene cambios sin guardar, Nuevo se lo
  avisa primero; guárdelo para conservarlos.
- **Archivo**: un menú con tres más:
  - **Exportar**: descarga la construcción actual como archivo JSON, para
    conservar una copia o llevarla a otro dispositivo. Los archivos usan un
    formato compacto que guarda los bloques como una tabla.
  - **Modelo 3D**: descarga la construcción como modelo 3D para otros programas
    (consulte [Descargar un modelo 3D](#descargar-un-modelo-3d)).
  - **Importar**: abre un archivo exportado como una construcción nueva con su
    propia identidad; no se guarda nada hasta que use **Guardar**. Los
    archivos exportados por versiones anteriores siguen abriéndose (se
    convierten al cargarse), pero ForkBuild 1.0.0 y anteriores no pueden
    abrir archivos exportados por esta versión.
  Cuando la construcción es suya, **Exportar** firma el archivo, para que
  quien lo importe pueda fiarse del nombre y la licencia que lleva. Sus
  propias construcciones se importan como ellas mismas. La de otra persona
  se abre como copia suya, que le da el crédito, cuando su licencia permite
  remezclas; cuando no lo permite, o cuando el archivo se cambió después de
  que su autor lo firmara, no se importa.
  Tampoco se importa la construcción de otra persona en un archivo sin su
  firma (pasado por otra persona, o exportado con su autor sin sesión
  iniciada), ya que cualquiera podría haber escrito su licencia: pida a su
  autor que se la exporte, o use **Editar una copia** en su página
  publicada. Una construcción que hizo con su autor se abre tal cual solo
  desde la exportación de su autor.
  Un archivo que no nombra autor, o que le
  nombra a usted, se abre como construcción suya, pero si no lleva su propia
  firma, su información dice **Importada de un archivo que no podía mostrar
  quién la hizo**, en cada copia y dondequiera que se publique.
  El archivo lleva la licencia que
  tiene la construcción al exportarla, así que puede publicar una
  construcción como **All Rights Reserved** y aun así dar a alguien una
  copia sobre la que pueda construir: elija otra licencia en **Propiedades de la
  construcción**, exporte y luego vuelva a ponerla. **Exportar todas las
  construcciones** y su **Importar**, en **Recientes**, funcionan igual.
- **Recientes**: vuelve a abrir algo que guardó antes (aparece después de
  su primer guardado; haga clic en el nombre de una construcción para
  abrirlo). Cuando ya guardó suficientes construcciones, aparece un cuadro de
  filtro para ir directamente a uno por su nombre. Cada entrada también
  tiene un botón **Colocar** (consulte
  [Instancias de estructuras](#instancias-de-estructuras-una-referencia-viva))
  para agregarla a su construcción *actual* en lugar de reemplazarla.
  **Exportar todas las construcciones**, al final, descarga todas las
  construcciones guardadas en un solo archivo; **Importar** lo vuelve a leer:
  guarda las construcciones que este dispositivo no tiene (ábralas desde
  Recientes), omite los que tiene sin cambios y guarda una copia al lado de
  cualquiera que tenga en otra versión. Los cambios sin guardar no se
  incluyen, así que guarde primero.

## Construir conmigo: construir juntos, en vivo

**Construir conmigo**, bajo el nombre de la construcción en la barra
lateral, crea un enlace que permite a sus amigos trabajar en esta
construcción con usted, al mismo tiempo. Envíelo como prefiera; también
aparece como código QR para un móvil. Un amigo que lo abre elige un nombre si
aún no lo ha hecho (sus bloques se añaden con su nombre), pulsa **Unirse** y
su construcción se abre en el Editor de su amigo. Desde entonces, cada
bloque que cualquiera de los dos coloque, mueva, cambie de color o elimine
aparece en ambas pantallas.

- Una franja sobre la escena muestra quién está construyendo, cada uno en su
  propio color, y cada uno ve adónde apunta el otro y qué tiene
  seleccionado, en ese color.
- **Deshacer** (`Ctrl/Cmd + Z`) retira su propio último paso en todas las
  pantallas, y **Rehacer** lo vuelve a poner; los pasos de sus amigos solo
  pueden deshacerlos ellos.
- Tiene que ser su propia construcción: una que usted empezó o una copia que
  hizo. Una construcción que empezó antes de elegir un nombre pasa a ser suya
  cuando invita a sus amigos a ella.
- Cualquiera que abra el enlace en sus primeros 30 minutos puede unirse,
  mientras la construcción siga abierta en su Editor. Todos los que se
  unieron pueden construir hasta que usted pulse **Detener**, abra otra
  construcción o salga del Editor. **Enlace**, en la franja, vuelve a
  mostrar el enlace.
- El Editor de cada amigo guarda su propia copia, en su dispositivo. Cuando
  usted se detiene, pueden conservarla, pero lo que cambien ya no le llega.
  Un amigo que no colocó ningún bloque no recibe crédito, así que su copia
  sigue siendo su construcción: al restaurarla desde una copia de
  seguridad, sigue la licencia de la construcción, como la de cualquier
  otra persona.
- Todos aquellos cuyos bloques incorpora su construcción figuran en ella: el
  panel de la construcción dice **Construida con** y sus nombres, y cuando
  usted publica, el enlace compartido y el árbol familiar también lo dicen,
  bajo su firma. La copia de cada amigo muestra los mismos créditos. Una
  copia que otra persona haga de ella empieza sin esos créditos; la suya es
  una construcción nueva.
- Cada nombre acreditado, y el autor de una construcción compartida, abre la
  página de esa persona: las construcciones que firmó su identidad y
  aquellas en las que otros le dan crédito. En el árbol familiar, el título
  de cada construcción la abre, y los nombres de su autor y de quienes la
  construyeron con él abren sus páginas. **Mis mundos** muestra
  **Construcciones que ayudó a hacer**, aquellas en las que un amigo le dio
  crédito a usted, y cada una abre su Mundo una vez publicada; sus otros
  dispositivos también las muestran, una vez conectados a este (o tras
  recibir una copia de sus datos).
- Unirse conecta directamente sus dos dispositivos, como **Pasear aquí
  conmigo**: cada uno puede ver la dirección IP del otro. Nadie pasa a ser
  un par recordado ni un amigo si usted no lo elige. Necesita un servidor de
  encuentro; el sitio oficial tiene uno.

## Descargar un modelo 3D

**Modelo 3D**, en **Archivo** en la barra de herramientas, descarga lo que tiene abierto
como un archivo que abren otros programas 3D, creado en este dispositivo (no
se sube nada):

- **glTF (.glb)**: en color. Se abre en Blender, el Visor 3D de Windows,
  motores de juego como Godot y Unity, y visores de modelos en línea. Una
  unidad de ForkBuild es un metro.
- **Para impresión 3D (.stl)**: de un solo color, en milímetros a escala
  1:100 (una puerta mide 20 mm y un cubo 10 mm), con Z hacia arriba y
  apoyado en la cama de impresión, así que un laminador (Cura, PrusaSlicer,
  Bambu Studio…) lo abre listo para imprimir; escálelo allí si lo quiere
  más grande. Los bloques que se tocan o se superponen quedan como piezas
  separadas, que los laminadores unen al laminar.
- **OBJ (.obj)**: en color (como colores de vértice), para programas más
  antiguos.

Cada bloque conserva la forma y el color exactos que tiene en ForkBuild, y
las estructuras que colocó se incluyen si están en este dispositivo (el
mensaje avisa si alguna no lo está). Cada archivo nombra la construcción, su
autor, su licencia y de qué es remezcla: en el copyright y los extras de
glTF, en la cabecera del STL y como comentarios en el OBJ. La página propia
de una construcción compartida ofrece las mismas descargas cuando su licencia
permite copias (consulte [Lo que abre un enlace](04-PublishingAndForking.md#lo-que-abre-un-enlace)).

## Describir la construcción

Presione `I`, o elija **Describir la construcción** en la paleta de
comandos, y el Editor dice de qué está hecha su construcción: cuántos
bloques, aproximadamente qué tan ancha, profunda y alta es, las estructuras
de la Biblioteca de construcción que hay en ella, las ventanas, puertas,
techos, árboles y otras piezas entre el resto de sus bloques, y sus colores
principales, con los nombres de los colores del pueblo. Un lector de
pantalla la lee en voz alta; además se queda arriba en la vista 3D
hasta que presione **Cerrar**, una forma rápida de revisar una construcción
sin girar la cámara a su alrededor. Se calcula en su dispositivo a partir de
los bloques, así que no se envía nada. La imagen de una construcción en su
enlace compartido y en una inserción lleva la misma descripción para los
lectores de pantalla.

## Comandos con sus propias palabras

Escriba lo que quiere en la paleta de comandos (`Ctrl/Cmd+K`) con sus
propias palabras, como *pinta el techo de rojo*, *selecciona todas las
ventanas* o *borra los árboles*, y su primera fila, **Según sus palabras**,
dice qué hará y con cuántos bloques: *Pintar 4 ventanas de Azul puerto*.
Presione `Enter`, o haga clic, para hacerlo en un solo paso que puede
deshacer. Entiende pintar, seleccionar y borrar; las partes de una
construcción (ventanas, puertas, techos, escaleras, arcos, vallas,
chimeneas, muebles, faroles, árboles, arbustos, rocas y césped), *todo*, o
lo que tenga seleccionado (*esto*, *estos*); y los colores del pueblo por
sus nombres o por palabras de todos los días (*rojo*, *gris oscuro*, *azul
claro*). Funciona en todos los idiomas de ForkBuild, en su dispositivo;
cualquier otra cosa que escriba busca entre las acciones como siempre.

## Decir un comando (voz)

Presione `V`, o **🎤 Voz** arriba en la vista 3D, y diga lo que quiere:
*pinta el techo de rojo*, *selecciona todas las ventanas*, *borra los
árboles*, *deshacer*. Presione `V` (o **Detener**) cuando termine; ForkBuild
dice lo que oyó y lo que hizo, en un solo paso que puede deshacer. Entiende
lo mismo que [Comandos con sus propias palabras](#comandos-con-sus-propias-palabras)
y cualquier acción dicha por su nombre. Una pregunta (*¿cómo invito a un
amigo?*) ofrece **Preguntar a la guía**.

Por voz nunca se publica, exporta, importa, empieza una construcción nueva
ni se crea un plano: una palabra mal oída nunca debe enviar su construcción
a ninguna parte, ni hacer lo que Deshacer no puede revertir. Eso hágalo a
mano. Y diga qué hacer: *pinta el techo de rojo*, no solo *el techo rojo*.

La primera vez explica lo que descarga activar la voz, unos 107 MB una sola
vez: un pequeño modelo de voz (Whisper) desde Hugging Face y su motor desde
jsDelivr. Se quedan en este navegador, así que después la voz funciona sin
conexión. Lo que dice se graba y se entiende en su dispositivo, y nunca se
envía (vea [Privacidad](Privacy.md)). **Desactivar la voz** y **Quitar el
modelo de voz** están en el panel de voz después de cada comando. Oye el
idioma en que se muestra ForkBuild.

Entiende mejor el inglés. En los demás idiomas, el pequeño modelo de voz aún
entiende mal muchas órdenes, y la voz lo dice antes de que la active; una
orden mal entendida suele no hacer nada, así que dígala otra vez o hágalo a
mano. En alemán, francés, indonesio, japonés, coreano y portugués, al modelo
se le dicen antes las palabras que ForkBuild entiende, lo que le ayuda a
entender bien más órdenes, con un segundo más o menos cada vez.
Dicha en voz alta, una orden actúa sobre lo que tiene seleccionado
solo cuando lo dice (*pinta esto de rojo*): si la parte que nombró se
entiende mal, no hace nada en lugar de pintar o borrar su selección.

La vista del mundo también escucha (vea
[Decir adónde ir](03-WorldView.md#decir-adónde-ir-voz)). El modelo de voz
trabaja en segundo plano, así que la vista nunca se detiene mientras escucha,
y sigue cargado cuando pasa de una a otra.

## Controles de cámara

- **Arrastrar**: orbitar alrededor de la escena
- **Rueda**: acercar y alejar
- **Inicio**, o **⌂ Toda la construcción** arriba a la izquierda de la
  vista: ver toda la construcción (la vista inicial mientras está vacía). En
  la paleta de comandos se llama **Ver toda la construcción**.

Una construcción se abre vista desde arriba en ángulo, entera en el encuadre.
La cámara se detiene un poco por encima del suelo, para que la construcción
y el suelo donde coloca sigan a la vista.

### Ver por dentro

**Ver por dentro**, arriba a la izquierda de la vista (arriba a la derecha
en un teléfono, debajo de **Herramientas**), corta la construcción por
encima de su planta baja, como hace la Vista del mundo cuando usted entra:
las paredes llegan más o menos a la altura de la cabeza y las habitaciones,
con sus muebles, se ven desde arriba. Construya en ellas como siempre: un
clic atraviesa lo que está cortado. **Mostrarla entera** vuelve a dibujarla
toda. No se quita nada; solo cambia lo que se dibuja.

## En un teléfono o una tableta

El Editor funciona con el tacto. Arrastre con un dedo para orbitar, con dos
para desplazar la vista y pellizque para hacer zoom. Un toque selecciona;
colocar lleva dos toques, uno para ver dónde va la pieza y otro sobre ella
(o **Colocar**) para dejarla. Arrastrar nunca selecciona ni coloca. En una
pantalla angosta, la barra lateral se abre desde el botón **Herramientas**,
arriba a la derecha de la escena, como una hoja sobre la mitad inferior de
la vista, así que lo seleccionado sigue a la vista encima; su tarjeta va
primero. Una barra al pie de la escena tiene
**Deshacer**, **Rehacer**, **Girar**, **Inclinar**, **Eliminar**,
**Múltiple** (cada toque agrega un bloque a la selección o lo quita),
**Recuadro** (arrastre para dibujar un recuadro de selección; la cámara
queda quieta hasta que lo desactive) y **Más**, que abre la Paleta de
comandos. Mientras coloca, **Colocar** y **Cancelar** ocupan el lugar de
**Eliminar**, **Múltiple** y **Recuadro**; **Cancelar** deja de colocar. En
un teléfono, la barra de herramientas sobre la escena se desplaza de lado,
así que **Guardar** y **Publicar** van primero en ella (después de **←
Volver al Mundo**, cuando lo hay). Consulte [Pantallas
táctiles](ControlsReference.md#pantallas-táctiles) para ver los detalles.
