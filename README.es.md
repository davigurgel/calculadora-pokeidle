# Calculadora PokeIdle

[Português](README.md) · [English](README.en.md) · **Español**

Herramientas para jugadores de [PokeIdle](https://pokeidle.io/?ref=82DYDX7), el MMO idle de pokemon que se juega en [pokeidle.io](https://pokeidle.io/?ref=82DYDX7), en cuatro pestañas.

## Idiomas

El sitio está en **portugués**, **inglés** y **español**. El selector con la bandera, en la esquina de la cabecera, cambia el idioma al instante, y la elección se guarda en el navegador. En la primera visita, el sitio usa el idioma del navegador (o portugués, si no es ninguno de los tres). Los números siguen el formato de cada idioma (1.273 / 1,273).

La ficha se puede pegar en cualquiera de los tres idiomas: el sitio lee la ficha copiada con el juego en portugués, inglés o español.

## Tema

El interruptor **Modo oscuro**, en la cabecera, alterna entre el tema claro y el oscuro, y la elección se guarda en el navegador. Mientras no eliges, el sitio sigue el tema del sistema, incluso si cambia con la página abierta.

## Compartir

El botón **Compartir**, en la cabecera, envía el enlace de la página de inicio en el idioma abierto. En el celular abre la ventana de compartir del sistema; en la computadora, copia el enlace. Pegado en WhatsApp, Discord o una red social, el enlace se convierte en una vista previa con imagen, título y descripción en ese idioma.

Cada idioma tiene su dirección: `/` en portugués, `/en/` en inglés y `/es/` en español. Quien abre una de ellas ve el sitio en ese idioma, y cambiar el idioma en el selector cambia la dirección también. El build genera una página por idioma, porque los robots que arman la vista previa no ejecutan JavaScript.

## Comparar pokemon

Pega la ficha de cada pokemon (botón **Copiar p/ ChatGPT** de la ficha en el juego) y mira cuál es el mejor y en qué.

- **Dónde va a luchar:** cada lugar del juego tiene su propia escala de nivel. Todas cuentan el nivel completo hasta 150; por encima:

  | Arena | Por encima de 150 | Ejemplo |
  | --- | --- | --- |
  | Hunt | completo | — |
  | PvP Clasificatorio, Gimnasio y Mundial | comprimido, exponente 0,45 | Nv 1000 lucha como 352 |
  | Guerra de Guilds | comprime más, exponente 0,2 | Nv 1000 lucha como 219 |
  | Showdown | tope en 150 | Nv 1000 lucha como 150 |

- **Nivel usado:** el de cada ficha o el mismo nivel para todos.
- **Ficha leída:** cada card muestra la imagen del pokemon y sus tipos en etiquetas de color.
- **Limpiar:** borra las fichas y vuelve la pestaña al inicio, con **Deshacer** en el aviso.
- **Resultado:**
  - el ganador y la diferencia con el 2.º;
  - un ranking con una barra del poder total, las etiquetas de los stats en los que cada uno es el mejor y el nivel en el que cada uno empataría con el 1.º;
  - una tabla con los stats lado a lado, donde ★ marca el valor más alto de cada columna.

El poder total es la suma de HP, ATK, DEF, SP.ATK y SP.DEF. El SPD queda fuera porque no entra en combate. La comparación no tiene en cuenta tipos, movimientos, alcance ni pasivas.

## Calcular XP

Mira cuánto XP falta hasta un nivel y cuánto tiempo lleva a tu ritmo actual.

- **Datos:**
  - quién va a subir (entrenador o pokemon);
  - nivel actual y el progreso dentro de él, en % (como lo muestra el juego) o en XP;
  - nivel deseado;
  - XP por hora (del panel **Sesión** del juego);
  - los bonos que ya están activos.
- **Resultado:** el tiempo hasta el nivel deseado, el XP que falta, cuánto falta para el próximo nivel y la tabla **"¿Y si activo un bono más?"**.
- **Bonos:** se multiplican, como en el juego. Con algún bono marcado, el sitio muestra tu XP por hora sin ellos. El XP Boost vale solo para el entrenador y el XP Boost Pokemon solo para el pokemon.
- **Boost de los Rezagados:** se calcula por tramos, ×500 hasta el nivel 3000 y ×10 hasta el nivel objetivo.

El tiempo supone que el XP por hora se mantiene igual hasta el final. Como sube cuando cambias a hunts más altas, el tiempo real tiende a ser menor.

## Armar equipo

Registra tus pokemon con el botón **Añadir pokemon**, que abre una ventana para pegar la ficha. La lista se guarda en este navegador.

- **Lista:** cada pokemon aparece con su sprite en pixel art y el alcance junto al nombre (ej.: "Gengar - 4🏹").
- **Tipos:** cada card muestra los tipos del pokemon en etiquetas de color, y el acordeón **Tipos: fortalezas y debilidades** abre la tabla de tipos de la wiki para él: de qué recibe más daño (×2 o ×4), qué resiste (×0,5 o ×0,25), a qué es inmune, y contra qué los golpes de sus tipos son fuertes (×2) o débiles (×0,5 o nada). En la hunt estos efectos aumentan (×2 pasa a ×2,5).
- **Quitar y deshacer:** la papelera pide confirmación, y luego un aviso permite deshacerlo durante unos segundos.
- **Hoja de cálculo:** **Exportar planilla de cálculo** descarga la lista y la configuración en un archivo .xlsx (se abre en Excel y en Google Sheets). **Importar hoja de cálculo** vuelve a cargar ese archivo, por ejemplo en otro navegador o después de borrar los datos del sitio. Si ya hay una lista, el sitio pregunta si quieres sustituirla o sumar las fichas nuevas (las repetidas quedan fuera). El aviso después de importar también permite deshacerlo. No edites la columna de la ficha: de ella el sitio saca el pokemon.
- **Edición sin volver a pegar:** en cada pokemon puedes cambiar el nivel, la función, la identificación, el Z-Move y el TM AoE.
- **Composición:** eliges cuántos puestos de Tank, Bruiser y Carry tiene el equipo; lo que sobra hasta 5 son puestos libres. Hay uno por defecto (1 Tank, 2 Bruisers, 2 Carries) y el atajo **Solo los 5 más fuertes**. Si falta pokemon de una función, el puesto va para el más fuerte que queda, con un icono ⓘ que explica el motivo.
- **Función sugerida:** Carry para quien ataca a distancia (alcance del tablero del PvP, por los stats base). En cuerpo a cuerpo, Tank para quien defiende más de lo que pega y Bruiser para quien pega más.
- **⚔ (valor estimado):** es el ⚔ de la ficha (el del ranking "Pokemon Fuerte"), convertido por la escala de nivel de la arena elegida. Sirve para comparar tus pokemon entre sí: no es el Poder en PvP ni el Poder en PvE de la tarjeta del juego, que usan otra cuenta que la wiki no publica. Z-Move y AoE desempatan.
- **Detalles en el equipo sugerido:** cada tarjeta del equipo tiene el botón **Detalles**, que abre hacia abajo lo que trae la ficha del pokemon: nota, potencia, calidad e IV, cada uno en el color de la franja del juego (gris, verde, azul, morado y dorado), Z-Move, AoE y la tabla con la base, el IV y el valor de cada stat. Es el mismo resumen de la pestaña Mercado.
- **Para quien está fuera del equipo:** el sitio dice el nivel que necesita para entrar y quién sale en su lugar.
- **Showdown:** quien las reglas del torneo prohíben (shiny, P5, variante de Outland, Z-Move o TM AoE) queda fuera, con el motivo.
- **Hunt:** solo lucha el pokemon activo, así que el sitio señala a un único mejor cazador, sin composición. Quien tiene TM AoE limpia el grupo de una vez, por eso su ⚔ cuenta multiplicado por el número de salvajes por grupo (campo editable, 5 por defecto, porque la wiki no dice el tamaño). Los demás ven el nivel que necesitan para ser el mejor de la hunt.
- **Posicionamiento:** en el PvP, el Gimnasio, el Mundial y el Showdown, el sitio dibuja tu mitad del tablero (las 30 casillas: 6, 8, 8, 4 y 4) con una casilla para cada uno del equipo, y explica el motivo. Todo pokemon ataca al enemigo más cercano, así que el que está más adelante recibe primero: delante, en el centro, va el que más aguanta (HP × defensa, en el nivel con que lucha). El cuerpo a cuerpo que aguanta mucho menos queda en diagonal detrás de él, fuera del primer objetivo pero a una casilla de la pelea, y cada tirador va en la fila desde la que su alcance llega al frente del enemigo. No tiene en cuenta el equipo del rival, los tipos ni las pasivas.
- **Armar en el tablero:** el botón de la sección Posicionamiento abre el tablero con toda tu lista para que lo armes a tu manera: arrastra cada pokemon a una casilla (hasta 5; soltar encima de otro los intercambia, arrastrar de vuelta a la lista lo quita) o, en el celular, toca el pokemon y luego la casilla. Doble clic quita del tablero al que está en él y pone al que está fuera en la mejor casilla libre, según quién ya está allí (con el tablero vacío, en la casilla que piden sus atributos). Cada uno recibe una evaluación (buena, se puede mejorar o mala) con los pros y contras de su casilla, con las mismas reglas de la sugerencia, y el sitio dice quién será el primer objetivo. El armado se guarda en este navegador; **Usar la sugerencia** y **Limpiar** empiezan de nuevo.

Las imágenes de los pokemon vienen del proyecto [PokeAPI](https://github.com/PokeAPI/sprites), por el número de la Pokédex de la ficha (en la versión shiny cuando el pokemon es shiny). Las variantes de Outland no tienen imagen allí y usan la de la especie normal (Ancient Pupitar muestra a Pupitar). Su nombre lleva un icono de brújula, con un globo que explica qué es la variante de Outland. Las Megas (la franja #3000 de la Pokédex, 3000 + el número de la especie) también usan la imagen de la especie normal (Mega Dragonite muestra a Dragonite), sin la brújula, y pueden jugar el Showdown.

## Avisos y licencia

- El pie de página de todas las pestañas dice de dónde vienen las imágenes y lleva los avisos de abajo.
- Pokémon y los nombres de los pokemon son marcas de Nintendo, Creatures Inc. y GAME FREAK inc. Las imágenes pertenecen a sus dueños.
- Sitio de fans, no oficial: no tiene relación con PokeIdle, Nintendo ni The Pokémon Company. Los valores son estimaciones, sin garantía.
- **Privacidad:** el sitio no recoge datos. La lista, el tablero, el tema y el idioma se guardan solo en el navegador de quien lo usa. El alojamiento (Vercel) y las imágenes (GitHub) reciben los datos técnicos de acceso, como la IP.
- **Licencia:** todos los derechos reservados. El código es público para leerlo, pero no se puede copiar, modificar ni publicar sin permiso. Mira el [LICENSE](LICENSE).

## Mercado

Cuánto vale un pokemon, por las ventas reales del Historial global del Mercado del juego, en Coins y en Gemas. La pestaña está en construcción, y un aviso arriba dice que los precios salen solo de datos públicos del Mercado del juego y pueden cambiar a medida que entren más ventas.

- **Ventas:** un recolector pide el Historial global del Mercado cada 30 segundos y publica las ventas cada 30 minutos en el [repositorio de datos](https://github.com/davigurgel/pokeidle-mercado-dados), con los últimos 30 días. La pestaña lee de ahí solo la familia del pokemon de la ficha y las piezas de TM, y muestra cuándo se actualizaron los datos.
- **Limpieza:** quedan fuera los intercambios entre cuentas de la misma persona (marcados por el recolector) y las ventas en Coins por debajo de 1M, que son oro pasando de mano, no precio.
- **Nicks:** el recolector descarta los nicks antes de publicar. No están en el repositorio ni pasan por el sitio.
- **Tasar:** pega la ficha y mira el pokemon con todo lo que trae (tipos, nota, poder ⚔, potencia, calidad con su "mejor que el X%", IV total, Z-Move, AoE y la tabla de base, IV y valor de cada stat) y, en Coins y en Gemas (solo las monedas en que la especie tuvo ventas), el precio probable, la franja donde quedó la mitad de ellas (del 25% al 75%) y cuánto recibes tras la comisión (15% en Coins; en Gemas, 13% hasta 500, 10% hasta 5.000 y 7,5% por encima, por tramo), con el valor del retiro en dólares.
- **Precio:** las ventas sin TM de la especie, en el mismo mercado (Coins, Gemas o shiny), se llevan a la nota y el nivel de la ficha, y el precio es su mediana; la franja probable son los cuartiles.
  - **Nota:** cada punto de nota de más multiplica el precio por ~1,8.
  - **Nivel:** hasta el Nv 400 el nivel casi no cambia el precio (sube rápido entrenando); por encima, cada vez que el nivel se duplica el precio queda ~3× mayor.
  - Los dos factores se midieron en las ventas reales (1.198 ventas de pokemon el 21/12/2026), probando cada venta contra las demás: en Coins, el 81% de las ventas queda a menos del 25% de la cuenta (antes, 75%), y por encima del Nv 400 el error típico bajó de ×1,86 a ×1,55. Gemas sin shiny todavía tiene ventas con demasiado ruido para medir factores propios y usa los mismos de Coins.
  - **Shiny en Gemas** tiene su propia regla: la nota pesa más (cada punto ≈ ×3,3) y el nivel casi nada (cada duplicación por encima del Nv 400 ≈ ×1,2). Con los factores de Coins, un shiny de nivel bajo llevado a nivel alto salía decenas de veces más caro (un Charizard shiny Nv 3.191 daba ~20,9K Gemas; con la regla propia, ~8,6K, cerca de la venta de un Charizard parecido con AoE, 8,5K). En las 4.392 ventas del 21/12/2026, la regla propia acierta el 39% de los shiny a menos del 25% (antes, 15%), con un error típico de ×1,45 (antes, ×2,11).
  - Las otras especies de la familia (cadena evolutiva, con Outland y Mega aparte) entran con peso 0,1, y una venta de hace una semana vale la mitad. Sin ninguna venta de la propia especie, el precio viene solo de la familia y el sitio avisa que puede fallar más.
- **Comparado con ventas:** cada tarjeta muestra la venta más barata, la del medio y la más cara de la especie, con nivel, nota y potencia, y, stat por stat (HP, ATK, DEF, SP.ATK, SP.DEF y SPD), quién tiene más, el tuyo o el vendido, y cuántos % más ("El tuyo +32%", "El vendido +37%"), con el valor mayor en negrita, como en la pestaña Comparar. Los stats del vendido se llevan al nivel del tuyo (el stat es proporcional al nivel), para mostrar quién nació mejor en cada uno; una diferencia de hasta 2% es empate. También muestra cuánto valdría cada venta con la nota y el nivel del tuyo. Las ventas quedan lado a lado en una sola tabla, una columna cada una, con tus stats en la primera; en el celular, botones eligen qué venta aparece.
- **Gráficos:** en cada moneda con ventas, dos gráficos con las ventas de la especie: **nota × precio** (cada venta con el precio que tendría en el nivel de la ficha) y **nivel × precio** (cada venta con el precio que tendría en la nota de la ficha). Así cada uno muestra un solo efecto. La línea discontinua es la regla de la cuenta, el rombo es el pokemon de la ficha y el Nv 400 queda marcado. Pasar el ratón (o el Tab) por una venta muestra sus datos, y las mismas ventas quedan en una tabla justo debajo.
- **Z-Move y AoE:** un Z-Move y un AoE se hacen con 10 fragmentos cada uno, así que cada uno sube el precio 10 veces el precio mediano del fragmento en las ventas, en la misma moneda. El cuadro **Z-Move y AoE** muestra la cuenta (10 fragmentos × precio del fragmento) de cada uno. Si la ficha tiene el TM, dice cuánto impacta en el precio ("El AoE impacta en ~3,5K Gemas en el precio del pokemon"; con los dos, también el impacto sumado); si no, cuánto sumaría ("Con AoE el precio tiende a subir ~3,5K Gemas"). Solo los de la ficha entran en el total, que muestra el precio sin TM y con los TMs de la ficha. La base usa solo ventas sin TM. Sin ventas del fragmento en esa moneda, el sitio avisa. Cuando hay ventas de la especie con los mismos TMs, su precio aparece para comparar.
- **Shiny aparte:** con una ficha shiny, el precio, la comparación con los mismos TMs y la mayor venta usan solo ventas shiny (y solo en Gemas); sin shiny, solo ventas sin shiny.
- **Mayor venta:** la venta más cara de la especie en los últimos 30 días, en Coins y en Gemas, con la fecha, el nivel, la nota, la potencia, la calidad, los TMs y el IV, el valor y el refinamiento de cada stat del pokemon vendido.
- **Gemas sin shiny:** los precios varían mucho para el mismo pokemon, así que el sitio avisa que el valor es solo una referencia.
- **Piso en Gemas:** mucha gente vende pokemon común por hasta 5 Gemas. Esas ventas se cuentan aparte, para no hundir el precio de quien vende de verdad.
- **Outland:** las variantes de Outland valen mucho menos que la forma normal y se reconocen por el nombre (Ancient Pupitar, Furious Gyarados…). Un nombre con pinta de Outland que el sitio no conoce genera un aviso.

## Desarrollo

    npm install
    npm run dev        # servidor local
    npm test           # pruebas (Vitest)
    npm run typecheck  # comprobación de tipos (TypeScript)
    npm run build      # build de producción en dist/
    npm run analise:ataque  # análisis de las ventas del Mercado (ver analises/README.md)

### Estructura

    public/              # favicon, íconos de la pantalla de inicio, manifiesto y la imagen de la vista previa del enlace (og-image.png)
    src/
    ├── index.tsx        # título, pestañas, pie de página y la pestaña activa (guardada en la URL: #comparar, #xp, #time, #mercado)
    ├── styles/
    │   ├── index.css    # junta los estilos globales, en orden
    │   ├── tokens.css   # lo que no cambia con el tema (fuente, esquinas, tiempos) y la lista de variables de color
    │   ├── themes/      # un archivo por tema: light.css y dark.css
    │   └── base.css     # base de la página y de los campos, solo con las variables
    ├── hooks/
    │   ├── useTheme.ts  # tema activo: elección guardada o el del sistema
    │   ├── useSpeciesMarket.ts # ventas de la familia de una especie y el índice del repositorio de datos
    │   └── useElementWidth.ts # ancho de un elemento, para que los gráficos dibujen al tamaño que tienen
    ├── pages/           # una carpeta por pestaña
    │   ├── Compare/     # ComparePage.tsx y, en components/, las partes que solo usa la pestaña Comparar
    │   ├── Xp/          # XpPage.tsx y las partes de la pestaña Calcular XP
    │   ├── Team/        # TeamPage.tsx y las partes de la pestaña Armar equipo
    │   └── Market/      # MarketPage.tsx y las partes de la pestaña Mercado
    ├── layout/          # el marco del sitio: Header, Footer y lo que solo ellos usan
    ├── components/      # componentes genéricos y reutilizables (íconos, Modal, Toast, Tabs, tipos…)
    ├── i18n/
    │   ├── i18n.ts      # configuración de i18next: idiomas, detección y formato de los números
    │   ├── locales/     # textos de cada idioma: pt_BR.json, en_US.json y es_ES.json
    │   └── *.test.ts(x) # los tres idiomas tienen las mismas claves, y ninguna pantalla queda sin traducir
    └── utils/
        ├── types.ts     # tipos compartidos
        ├── utils.ts     # lectura de la ficha, escalas de nivel y comparación
        ├── xp.ts        # curva de XP, bonos y tiempo
        ├── team.ts      # funciones, alcance, poder y armado del equipo
        ├── typeChart.ts # tabla de tipos y fortalezas y debilidades de cada pokemon
        ├── outland.ts   # especie normal de cada variante de Outland, para la imagen
        ├── storage.ts   # lista de pokemon guardada en el navegador
        ├── spreadsheet.ts # exportar e importar la lista en una hoja .xlsx
        ├── positioning.ts # tablero del PvP y dónde va cada uno del equipo
        ├── board.ts     # armado libre en el tablero: mover, evaluar y guardar
        ├── language.ts  # idiomas del sitio, la dirección de cada uno y elección del idioma del navegador
        ├── meta.ts      # título, descripción y vista previa del enlace de cada idioma (vite.config.ts genera en/ y es/)
        ├── theme.ts     # temas del sitio, elección guardada y el tema del sistema
        ├── market.ts    # Outland, nombre de las piezas de TM, precio corto y fecha de la venta
        ├── marketRepo.ts # lectura del índice y de los archivos del repositorio de datos
        ├── marketLoader.ts # búsqueda en el repositorio, con caché: solo el archivo de hoy se busca de nuevo
        ├── family.ts    # familia de precio: cadena evolutiva, con Outland y Mega aparte
        ├── evolutionChains.ts # cadena evolutiva de cada especie (del PokeAPI)
        ├── pricing.ts   # precio: ventas ajustadas por nota y nivel, y el valor de los TMs
        ├── priceChart.ts # gráficos del Mercado: escalas, marcas y la línea de la regla
        ├── commission.ts # comisión del Mercado y el valor del retiro de las Gemas
        ├── share.ts     # enlace de inicio en el idioma abierto y el camino: ventana del sistema o copiar
        └── *.test.ts    # pruebas

Las reglas del juego (fórmulas, escalas de nivel y curva de XP) siguen la wiki de PokeIdle de [pokeidle.io](https://pokeidle.io/?ref=82DYDX7). Las pruebas comprueban los números de esa wiki. Los nombres del juego en cada idioma (Late Joiner Boost, Boost de los Rezagados…) también vienen de la wiki de ese idioma.

### Temas

Los componentes no usan colores fijos: solo las variables de `src/styles/tokens.css` (`--background`, `--panel`, `--ink`, `--accent`…). Cada tema las define todas con el selector `:root[data-theme="<id>"]`, y el sitio pone el `data-theme` en el `<html>`. Para crear un tema:

1. Copia `src/styles/themes/dark.css` (o `light.css`) a `src/styles/themes/<id>.css`, y cambia el selector y los colores.
2. Importa el archivo en `src/styles/index.css`.
3. Añade `{ id: '<id>', scheme: 'light' | 'dark' }` a `THEMES`, en `src/utils/theme.ts`, y el id a la lista `themes` del script del `index.html` (`npm test` comprueba que coincidan).

El interruptor alterna entre el claro y el oscuro por defecto de `SCHEME_THEMES`. Con más de un tema del mismo esquema, cambia el interruptor por un selector.

### Textos y traducciones

Todo texto de la pantalla está en `src/i18n/locales`. Para cambiar o añadir un texto, edita los tres archivos con la misma clave: `npm run typecheck` avisa de una clave que no existe, y `npm test` avisa de una clave, variable o forma de plural que falte en algún idioma.

Este README también existe en [portugués](README.md) e [inglés](README.en.md): al cambiar uno, actualiza los otros dos.
