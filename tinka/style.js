let jugadores = [];
let jugadorActual = 0;
let maxJugadores = 1;

const elementos = {
  mensaje: document.querySelector('#mensaje'),
  jugador: document.querySelector('#jugador'),
  credito: document.querySelector('#credito'),
  ganadores: document.querySelector('#ganadores'),
  botones: document.querySelector('#botones'),
  elegidos: document.querySelector('#elegidos'),
  coincidencias: document.querySelector('#coincidencias'),
  premios: document.querySelector('#premios'),
  sorteo: document.querySelector('#sorteo'),
  limpiar: document.querySelector('#limpiar'),
  reiniciar: document.querySelector('#reiniciar')
};

function pedirCantidadJugadores() {
  let total = Number(prompt("¿Cuántos jugadores participarán? (Máx 10)")) || 1;
  if (total < 1) total = 1;
  if (total > 10) total = 10;
  return total;
}

function crearJugadores() {
  maxJugadores = pedirCantidadJugadores();
  jugadores = Array(maxJugadores).fill().map(() => ({
    numeros: [],
    aciertos: [],
    creditos: 100
  }));
  jugadorActual = 0;
}

function mostrarSeleccionesJugadores() {
  let texto = "";
  jugadores.forEach((jugador, i) => {
    texto += `Jugador ${i + 1}: ${jugador.numeros.length}/6 (${jugador.numeros.join(", ") || "---"}) | Créditos: ${jugador.creditos}\n`;
  });
  elementos.coincidencias.textContent = texto;
}

function actualizarUI() {
  elementos.jugador.textContent = `Jugador ${jugadorActual + 1}`;
  elementos.credito.value = jugadores[jugadorActual].creditos;
  elementos.mensaje.textContent = `Elige 6 números (${jugadores[jugadorActual].numeros.length}/6)`;
  mostrarSeleccionesJugadores();
}

function crearBotonesNumeros() {
  elementos.botones.innerHTML = "";
  for (let i = 1; i <= 48; i++) {
    const btn = document.createElement("button");
    btn.classList.add("numero-btn");
    btn.textContent = i;
    btn.dataset.numero = i;

    btn.addEventListener("click", function () {
      const numero = Number(this.dataset.numero);
      const jugador = jugadores[jugadorActual];

      if (jugador.creditos <= 0) {
        elementos.mensaje.textContent = "❌ Sin créditos";
        return;
      }

      if (jugador.numeros.length < 6 && !jugador.numeros.includes(numero)) {
        jugador.numeros.push(numero);
        this.classList.add("seleccionado");
        jugador.creditos--;
        actualizarUI();

        if (jugador.numeros.length === 6) {
          if (jugadorActual < maxJugadores - 1) {
            jugadorActual++;
            actualizarUI();
            actualizarBotonesSegunJugador();
          } else {
            elementos.mensaje.textContent = "✅ Todos listos, presiona SORTEAR";
          }
        }
      }
    });

    elementos.botones.appendChild(btn);
  }
}

function actualizarBotonesSegunJugador() {
  const numsJugador = jugadores[jugadorActual].numeros;
  document.querySelectorAll(".numero-btn").forEach(btn => {
    const n = Number(btn.dataset.numero);
    btn.classList.remove("seleccionado");
    if (numsJugador.includes(n)) {
      btn.classList.add("seleccionado");
    }
  });
}

function sortear() {
  if (jugadores.some(j => j.numeros.length < 6)) {
    elementos.mensaje.textContent = "❌ Todos los jugadores deben elegir 6 números";
    return;
  }

  const numeros = Array.from({ length: 48 }, (_, i) => i + 1);
  const ganadores = [];
  for (let i = 0; i < 6; i++) {
    const idx = Math.floor(Math.random() * numeros.length);
    ganadores.push(numeros.splice(idx, 1)[0]);
  }

  elementos.ganadores.textContent = `Ganadores: ${ganadores.join(", ")}`;

  let textoPremios = "";
  let mayorPremio = 0;
  let menorPremio = Infinity;
  let ganadorMayor = "";
  let ganadorMenor = "";

  jugadores.forEach((jugador, i) => {
    const aciertos = jugador.numeros.filter(n => ganadores.includes(n));
    jugador.aciertos = aciertos;

    let premio = 0;
    if (aciertos.length === 3) premio = 30;
    else if (aciertos.length === 4) premio = 100;
    else if (aciertos.length === 5) premio = 500;
    else if (aciertos.length === 6) premio = 10000;

    jugador.creditos += premio;

    if (premio > 0) {
      textoPremios += `Jugador ${i + 1}: S/.${premio} (${aciertos.length} aciertos, eligió: ${jugador.numeros.join(", ")}) | Créditos finales: ${jugador.creditos}\n`;
      if (premio > mayorPremio) {
        mayorPremio = premio;
        ganadorMayor = `Jugador ${i + 1}`;
      }
      if (premio < menorPremio) {
        menorPremio = premio;
        ganadorMenor = `Jugador ${i + 1}`;
      }
    }
  });

  if (textoPremios === "") {
    elementos.premios.textContent = "Sin premios esta ronda";
  } else {
    elementos.premios.textContent =
      textoPremios +
      `\n🏆 Premio mayor: ${ganadorMayor} (S/.${mayorPremio})` +
      `\n🥉 Premio menor: ${ganadorMenor} (S/.${menorPremio})`;
  }

  mostrarSeleccionesJugadores();
  elementos.mensaje.textContent = "🎉 Sorteo realizado";
}

function limpiarRonda() {
  jugadores.forEach(j => {
    j.numeros = [];
    j.aciertos = [];
  });
  jugadorActual = 0;
  document.querySelectorAll(".numero-btn").forEach(btn => {
    btn.classList.remove("seleccionado");
  });
  elementos.ganadores.textContent = "Ganadores:";
  elementos.elegidos.textContent = "Elegidos:";
  elementos.coincidencias.textContent = "Coincidencias:";
  elementos.premios.textContent = "Premios:";
  actualizarUI();
  elementos.mensaje.textContent = "🔄 Ronda reiniciada (se mantienen créditos)";
}

function reiniciarJuego() {
  crearJugadores();
  crearBotonesNumeros();
  elementos.ganadores.textContent = "Ganadores:";
  elementos.elegidos.textContent = "Elegidos:";
  elementos.coincidencias.textContent = "Coincidencias:";
  elementos.premios.textContent = "Premios:";
  elementos.mensaje.textContent = "Nuevo juego, nueva cantidad de jugadores";
  actualizarUI();
}

elementos.sorteo.addEventListener("click", sortear);
elementos.limpiar.addEventListener("click", limpiarRonda);
elementos.reiniciar.addEventListener("click", reiniciarJuego);

crearJugadores();
crearBotonesNumeros();
actualizarUI();
