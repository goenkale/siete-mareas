# Siete Mareas

Dos puertos, un barco y siete cartas por persona. La carta más alta decide el rumbo y la más baja determina la distancia.

## Jugar

Descarga [index.html](index.html) y ábrelo en el navegador. El archivo funciona sin conexión. Puedes jugar contra la máquina en tres niveles o pasar el dispositivo para una partida entre dos personas.

Para jugar en papel, imprime [el tablero, las cartas y los retos](docs/Siete-Mareas-Mesa.pdf) en A4 horizontal. También puedes usar dos palos de una baraja del 1 al 7 y una moneda.

## Reglas

1. El barco empieza en el centro, a siete pasos de cada puerto. Cada jugador tiene una carta de cada valor del 1 al 7.
2. En cada marea, elegid una carta en secreto. Mostrad las dos a la vez y descartadlas boca arriba.
3. El barco avanza hacia el puerto de quien jugó la carta más alta, tantos pasos como indique la menor. Un empate deja el barco en su sitio.
4. Si el barco llega exactamente a tu puerto, ganas. Si lo rebasas, naufragas y gana tu rival.
5. Si se agotan las cartas, gana el puerto más cercano. Si el barco sigue en el centro, hay empate.

## La última vela

Juegas con Oeste. Te faltan cuatro pasos y conservas el 1 y el 7. El Este tiene el 3 y el 5. ¿Qué carta garantiza que ganarás? Puedes comprobarlo en el segundo reto.

<img src="docs/La-ultima-vela.png" alt="El barco se encuentra a cuatro pasos del Oeste. Quedan dos mareas." width="540">

## Desarrollo

El juego usa JavaScript y Canvas. Los archivos editables están en `src/`. Para regenerar el HTML autónomo con Node.js, ejecuta `npm run build` desde la raíz. El archivo `index.html` se incluye en el repositorio para jugar directamente.

Para ejecutar las pruebas, instala las dependencias de desarrollo con `npm install` y ejecuta `npm test`. Se comprueba que el HTML coincide con los fuentes, se evalúan las 19.843 posiciones del motor y los cuatro retos, y se simulan las acciones de la interfaz.

Las fuentes Fraunces y DM Sans se distribuyen con sus avisos y licencias SIL Open Font License en [src/font.css](src/font.css).
