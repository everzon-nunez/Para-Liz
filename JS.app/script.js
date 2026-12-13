"use strict";

const claveCorrecta = "202608";
const mensajes = [
    "Si pudiera pedir un deseo cada noche, pediría que la vida me permita compartir muchos momentos bonitos contigo. ❤️",
    "Aunque estemos lejos, siempre hay pequeños detalles que me hacen sentirte cerquita de mí. 💗",
    "No necesito un cielo perfecto; me basta con encontrar una razón para sonreír y pensar en ti. ✨",
    "Si pudiera guardar un instante para siempre, elegiría uno en el que pudiera verte sonreír. 🌷",
    "Hay personas que hacen más bonitos hasta los días más simples. Tú eres una de esas personas para mí. ❤️",
    "Que este atardecer te recuerde que incluso los días más largos terminan dejando algo bonito. 🌅",
    "Ojalá algún día podamos mirar un cielo así, juntos, sin tener que despedirnos tan pronto. 🥹",
    "Y si vuelves a mirar estas estrellas, recuerda que alguien llamado Jhon preparó este pequeño universo pensando en Liz. 💖"
];
const porId = (id) => document.getElementById(id);
const portada = porId("portada");
const carta = porId("carta");
const atardecer = porId("atardecer");
const clave = porId("clave");
const error = porId("error");
const abrir = porId("abrir-atardecer");
const dialogo = porId("mensaje");

function cambiarPantalla(actual, siguiente, destinoFoco) {
    actual.hidden = true;
    siguiente.hidden = false;
    window.scrollTo(0, 0);
    destinoFoco.focus({ preventScroll: true });
}

porId("formulario").addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (clave.value.trim() !== claveCorrecta) {
        clave.value = "";
        clave.setAttribute("aria-invalid", "true");
        error.textContent = "Esa fecha no coincide. Inténtalo otra vez.";
        clave.focus();
        return;
    }
    clave.value = "";
    clave.removeAttribute("aria-invalid");
    error.textContent = "";
    cambiarPantalla(portada, atardecer, porId("titulo-atardecer"));
    escenaAnimada.abrir();
    prepararMusica();
});

porId("formulario").querySelector("button[type=submit]").disabled = false;

clave.addEventListener("input", () => {
    clave.removeAttribute("aria-invalid");
    error.textContent = "";
});

abrir.addEventListener("click", () => {
    cambiarPantalla(carta, atardecer, porId("titulo-atardecer"));
    escenaAnimada.abrir();
});

function abrirCarta() {
    cambiarPantalla(atardecer, carta, porId("titulo-carta"));
    escenaAnimada.actualizar();
}

porId("leer-carta").addEventListener("click", abrirCarta);
document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && !atardecer.hidden && !dialogo.open) {
        abrirCarta();
    }
});

const leidas = new Set();
const estadoEstrellas = porId("estado-estrellas");

mensajes.forEach((mensaje, indice) => {
    const estrella = document.createElement("button");
    estrella.type = "button";
    estrella.className = "estrella";
    estrella.setAttribute("aria-label", `Leer mensaje ${indice + 1} de ${mensajes.length}`);
    estrella.style.setProperty("--demora", `${indice * -.45}s`);
    const brillo = document.createElement("span");
    brillo.setAttribute("aria-hidden", "true");
    brillo.textContent = "✦";
    estrella.append(brillo);
    estrella.addEventListener("click", () => {
        porId("texto-mensaje").textContent = mensaje;
        dialogo.showModal();
        if (!leidas.has(indice)) {
            leidas.add(indice);
            estrella.classList.add("leida");
            estrella.setAttribute("aria-label", `Volver a leer mensaje ${indice + 1} de ${mensajes.length}`);
            estadoEstrellas.textContent = leidas.size === mensajes.length
                ? "Has leído todos los mensajes."
                : `${leidas.size} de ${mensajes.length} mensajes leídos`;
        }
    });
    porId("estrellas").append(estrella);
});

function prepararMusica() {
    const boton = porId("musica");
    const audio = new Audio();
    audio.preload = "metadata";
    audio.loop = true;
    audio.addEventListener("loadedmetadata", () => { boton.hidden = false; }, { once: true });
    audio.addEventListener("error", () => { boton.hidden = true; });
    audio.src = "WhatsApp Audio 2026-09-19 at 1.25.11 PM.mpeg";
    boton.addEventListener("click", async () => {
        boton.disabled = true;
        try {
            if (audio.paused) {
                await audio.play();
            } else {
                audio.pause();
            }
        } catch {
            boton.textContent = "Volver a intentar reproducir";
        } finally {
            boton.setAttribute("aria-pressed", String(!audio.paused));
            if (!audio.paused || boton.textContent !== "Volver a intentar reproducir") {
                boton.textContent = audio.paused ? "Reproducir música" : "Pausar música";
            }
            boton.disabled = false;
        }
    });
}

const escenaAnimada = (() => {
    const cielo = porId("movimiento");
    const ctx = cielo.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const pareja = porId("pareja");
    const siluetas = porId("siluetas");
    const figuras = siluetas.getContext("2d");
    let ultimoMar = -1;
    const azar = (min, max) => min + Math.random() * (max - min);
    const meteoros = [];
    let estrellas = [];
    let raf = 0;
    let anterior = 0;
    let tiempo = 0;
    let proximo = .4;
    let ancho = 0;
    let alto = 0;
    let densidad = 1;
    let texturaNube;
    const agua = document.createElement("canvas");
    const pincelAgua = agua.getContext("2d");
    let muestraAgua;
    const espejo = document.createElement("canvas");
    const cieloReflejado = espejo.getContext("2d", { willReadFrequently: true });
    const mascaraSombra = document.createElement("canvas");
    const pincelSombra = mascaraSombra.getContext("2d");
    let marcoPareja;
    let espumaOrilla = [];
    const charcos = [];
    let olaAnterior = [];
    const frentes = [.08, .39, .71];
    let terreno;
    let densidadX = 0;
    let densidadY = 0;
    let nubes = [];
    let colocarAlAbrir = true;
    const horizonteRelativo = .575;
    const gravedad = 9.81;
    const componentes = [
        // Longitud (m), rumbo lateral (rad), amplitud visual y fase inicial.
        [8.1, .16, .44, 1.7], [4.7, -.35, .31, .2],
        [2.5, .58, .19, 4.6], [1.15, -.64, .10, 2.8]
    ].map(([longitud, rumbo, amplitud, fase]) => {
        const k = 2 * Math.PI / longitud;
        return {
            kx: Math.sin(rumbo) * k, kz: Math.cos(rumbo) * k, amplitud, fase,
            // Dispersión lineal de ondas de gravedad en agua profunda.
            frecuencia: Math.sqrt(gravedad * k)
        };
    });

    function sembrarCielo() {
        estrellas = Array.from({ length: 245 }, () => ({
            x: Math.random(), y: azar(.012, .55), radio: azar(.32, 1.27),
            fase: azar(0, 6.28), ritmo: azar(.9, 4.2)
        }));
        nubes = Array.from({ length: 9 }, (_, i) => ({
            origen: i * .231 + azar(-.06, .06),
            y: azar(.19, .53),
            ancho: azar(.25, .61),
            espesor: azar(.55, 1.10),
            distancia: azar(.58, 1.40)
        }));
    }

    function colocarEstrellasGrandes() {
        const botones = [...porId("estrellas").children];
        const encabezado = atardecer.querySelector(".encabezado-atardecer");
        const rect = encabezado.getBoundingClientRect();
        const base = atardecer.getBoundingClientRect();
        const tope = Math.min(alto * .45, Math.max(alto * .20, rect.bottom - base.top + 25));
        const limite = alto * .535;
        const margen = 27;
        const posiciones = [];
        for (let intento = 0; intento < 850 && posiciones.length < botones.length; intento++) {
            const x = azar(margen, ancho - margen);
            const y = azar(tope, limite);
            const radioSol = Math.max(20, Math.min(ancho, alto) * .056);
            if (Math.hypot(x - ancho * .74, y - alto * .39) < radioSol + 22) continue;
            if (posiciones.some(p => Math.abs(p.x - x) < 52 && Math.abs(p.y - y) < 53)) continue;
            posiciones.push({ x, y });
        }
        // Mantiene todos los mensajes accesibles incluso con zoom muy alto.
        if (posiciones.length !== botones.length) {
            posiciones.length = 0;
            for (let i = 0; i < botones.length; i++) {
                posiciones.push({
                    x: (i % 4 + .5) * ancho / 4,
                    y: tope + (Math.floor(i / 4) + .5) * (limite - tope) / 2
                });
            }
        }
        posiciones.sort((a, b) => a.y - b.y);
        botones.forEach((boton, i) => {
            boton.style.setProperty("--x", `${posiciones[i].x}px`);
            boton.style.setProperty("--y", `${posiciones[i].y}px`);
        });
    }

    // Ráfagas continuas: las nubes integran la velocidad, las telas responden con retardo.
    function brisa(t) {
        return .56 + .23 * Math.sin(t * .81) + .14 * Math.sin(t * 1.72 + .6)
            + .07 * Math.sin(t * 3.56 - .4);
    }

    function deriva(t) {
        return .56 * t + .23 / .81 * (1 - Math.cos(t * .81))
            + .14 / 1.72 * (Math.cos(.6) - Math.cos(t * 1.72 + .6))
            + .07 / 3.56 * (Math.cos(-.4) - Math.cos(t * 3.56 - .4));
    }

    function crearNube() {
        const superficie = document.createElement("canvas");
        superficie.width = 420;
        superficie.height = 115;
        const pincel = superficie.getContext("2d");
        for (let i = 0; i < 29; i++) {
            const x = 65 + i * 10 + azar(-11, 11);
            const y = 74 - Math.sin(i / 28 * Math.PI) * azar(12, 39);
            pincel.save();
            pincel.translate(x, y);
            pincel.scale(azar(29, 67), azar(8, 29));
            const color = pincel.createRadialGradient(0, .24, 0, 0, 0, 1);
            color.addColorStop(0, "#fba99166");
            color.addColorStop(.43, "#d884a638");
            color.addColorStop(1, "#a46c9400");
            pincel.fillStyle = color;
            pincel.fillRect(-1,-1,2,2);
            pincel.restore();
        }
        return superficie;
    }

    function redimensionar() {
        const nuevoAncho = cielo.clientWidth;
        const nuevoAlto = cielo.clientHeight;
        if (!nuevoAncho || !nuevoAlto) return false;
        if (nuevoAncho === ancho && nuevoAlto === alto) return true;
        ancho = nuevoAncho;
        alto = nuevoAlto;
        densidad = Math.min(devicePixelRatio || 1, 1.35, 1440 / ancho, 1200 / alto);
        cielo.width = Math.round(ancho * densidad);
        cielo.height = Math.round(alto * densidad);
        densidadX = cielo.width / ancho;
        densidadY = cielo.height / alto;
        prepararAgua();
        colocarAlAbrir = true;
        medirPareja();
        return true;
    }

    function tramoColor(gradiente, colores) {
        for (const [posicion, color] of colores) gradiente.addColorStop(posicion, color);
        return gradiente;
    }

    function dibujarCrepusculo(t, horizonte) {
        const noche = Math.min(1, t / 52);
        const velo = ctx.createLinearGradient(0,0,0,horizonte);
        velo.addColorStop(0, `rgba(14,17,44,${noche * .38})`);
        velo.addColorStop(.65, `rgba(36,29,69,${noche * .22})`);
        velo.addColorStop(1, "#4e375c00");
        ctx.fillStyle = velo;
        ctx.fillRect(0,0,ancho,horizonte);
    }

    function dibujarSol(t, horizonte) {
        // Proyección local de una trayectoria solar, acelerada para la escena.
        const fase = Math.min(1, t / 48);
        const x = ancho * (.74 - .17 * fase);
        const radio = Math.max(20, Math.min(ancho, alto) * .056);
        const y = horizonte - alto * .185 + (alto * .185 + radio * 1.04) * fase;
        const visible = Math.max(0, Math.min(1, (horizonte - y + radio) / (2 * radio)));
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, ancho, horizonte);
        ctx.clip();
        ctx.globalAlpha = .55 + .45 * visible;
        ctx.fillStyle = tramoColor(ctx.createRadialGradient(x,y,radio*.22,x,y,radio*3.8), [
            [0,"#ffd981b8"], [.29,"#ffa35a56"], [.68,"#ff96551e"], [1,"#ff875600"]
        ]);
        ctx.fillRect(x-radio*4,y-radio*4,radio*8,radio*8);
        ctx.globalAlpha = 1;
        ctx.fillStyle = tramoColor(ctx.createLinearGradient(x,y-radio,x,y+radio), [
            [0,"#fff7c9"], [.53,"#ffd17d"], [1,"#ff9061"]
        ]);
        ctx.beginPath();
        ctx.ellipse(x,y,radio,radio*(.81+.19*visible),0,0,Math.PI*2);
        ctx.fill();
        ctx.restore();
        return { x: x / ancho, y: y / alto, visible };
    }

    function prepararAgua() {
        agua.width = Math.min(330, Math.max(156, Math.round(ancho * .47)));
        agua.height = Math.min(160, Math.max(93, Math.round(alto * .23)));
        muestraAgua = pincelAgua.createImageData(agua.width, agua.height);
        espejo.width = Math.min(agua.width, 224);
        espejo.height = 110;
        const aspecto = ancho / (alto * (1 - horizonteRelativo));
        terreno = new Float32Array(agua.width * agua.height * 4);
        for (let fila = 0; fila < agua.height; fila++) {
            const p = (fila + .5) / agua.height;
            const z = 1.9 / (.095 + p);
            for (let columna = 0; columna < agua.width; columna++) {
                const u = (columna + .5) / agua.width;
                const x = (u - .5) * z * aspecto * 1.38;
                const indice = (fila * agua.width + columna) * 4;
                terreno[indice] = x + .18 * Math.sin(z * 1.8 + x * .7);
                terreno[indice+1] = z + .15 * Math.sin(x * 1.23 + z * .84);
                let semilla = Math.imul(columna + 127, 374761393) ^ Math.imul(fila + 67, 668265263);
                semilla = Math.imul(semilla ^ (semilla >>> 13), 1274126177);
                const grano = ((semilla ^ (semilla >>> 16)) >>> 0) / 4294967295 - .5;
                const bancos = Math.sin(u * 27 + p * 8 + 1.4 * Math.sin(p * 19));
                terreno[indice+3] = grano * 13 + bancos * 2.5;
            }
        }
        espumaOrilla = new Float32Array(agua.width);
        ultimoMar = -1;
    }

    function dibujarMar(t, sol, horizonte) {
        if (ultimoMar >= 0 && Math.abs(t - ultimoMar) < .044) return;
        const { width, height, data } = muestraAgua;
        const mapa = capturarCielo(horizonte);
        const anchoMapa = espejo.width;
        const altoMapa = espejo.height;
        const suave = x => {
            const p = Math.max(0, Math.min(1,x));
            return p * p * (3 - 2 * p);
        };
        const reloj = componentes.map(o => o.frecuencia * t * .91 + o.fase);
        const racha = brisa(t - .7);
        for (let columna=0; columna<width; columna++) {
            espumaOrilla[columna] = costaEn((columna+.5)/width,t);
        }
        const olas = frentes.map(fase => faseOla(t,fase));
        const proporcionLuz = .19 + sol.visible * .81;
        for (let fila = 0; fila < height; fila++) {
            const p = (fila + .5) / height;
            const fondo = suave(p / .85);
            const detalle = suave((p - .015) / .20);
            const anchoReflejo = .024 + p * .106;
            // El agua refleja más luz cuando se mira con un ángulo rasante.
            const rasante = 1 - .72 * p;
            const fresnel = .16 + .75 * rasante ** 4;
            const bruma = (1 - detalle) * 9;
            for (let columna = 0; columna < width; columna++) {
                const u = (columna + .5) / width;
                const i = (fila * width + columna) * 4;
                const x = terreno[i], z = terreno[i+1];
                let elevacion = 0;
                let pendiente = 0;
                let inclinacionLateral = 0;
                for (let j = 0; j < componentes.length; j++) {
                    const o = componentes[j];
                    const fase = o.kx * x + o.kz * z + reloj[j];
                    elevacion += o.amplitud * Math.sin(fase);
                    const derivada = o.amplitud * Math.cos(fase);
                    pendiente += o.kz * derivada;
                    inclinacionLateral += o.kx * derivada;
                }
                // Las ondulaciones cortas rompen el reflejo en destellos irregulares.
                const rizo = Math.sin(x * 13.7 + z * 18.3 + t * 7.2 + elevacion * 1.7);
                pendiente += rizo * .16 * racha * detalle;
                const perfilReflejo = (u - sol.x + inclinacionLateral * .044 * p) / anchoReflejo;
                const reflejo = 1 / (1 + perfilReflejo * perfilReflejo * 1.9);
                const faceta = suave((pendiente + elevacion * .38 + .25) / 1.46);
                const destello = reflejo * (.10 + .90 * faceta) * proporcionLuz * (1 - p * .34);
                // Reflejamos el cielo que se acaba de dibujar. Las facetas desplazan su imagen.
                const muestraX = Math.max(0, Math.min(anchoMapa - 1, Math.floor(
                    (u + inclinacionLateral * p * .034 + rizo * p * .006) * anchoMapa
                )));
                const muestraY = Math.max(0, Math.min(altoMapa - 1, Math.floor(
                    (1 - p * .81 + pendiente * .096 * detalle) * altoMapa
                )));
                const pixelCielo = (muestraY * anchoMapa + muestraX) * 4;
                const ribera = espumaOrilla[columna];
                const distancia = p - ribera;
                const arena = suave(distancia / .024);
                const humedad = 1 - suave(distancia / .19);
                const frente = 1 - suave(Math.abs(distancia + .002) / .019);
                const rotura = suave((elevacion + pendiente * .17 + .48) / .93);
                const estirada = suave((distancia + .064) / .044) * (1 - suave((distancia + .020) / .022));
                let crestas = 0;
                let surco = 0;
                if (p < ribera + .023) {
                    for (const ola of olas) {
                        const centro = posicionOla(ola,u,ribera);
                        const espacio = p-centro;
                        const anchoCresta = .003 + .007 * ola.avance;
                        const ruptura = suave((ola.avance-.65)/.23) * (1-suave((ola.avance-.95)/.05));
                        const frenteOla = suave(1-Math.abs(espacio)/anchoCresta);
                        const fragmentos = suave((elevacion + rizo*.28 + .61)/1.19);
                        const fuerza = .32 + .68 * fragmentos;
                        crestas += frenteOla * fuerza * (.08 + .86 * ruptura);
                        if (espacio > 0 && espacio < .030) {
                            surco += suave(1-espacio/.030) * ola.avance * fuerza;
                        }
                    }
                }
                const espuma = crestas + frente * (.23 + .55 * rotura + .10 * racha + .08 * rizo * rotura)
                    + estirada * .18 * suave((rotura + rizo * .28 - .2) / .64);
                const micro = terreno[i+3] * (.8 + .2 * humedad);
                const agita = (elevacion * (.69 + racha * .30) + rizo * .055 * racha) * detalle - surco * .24;
                const aguaR = (49 - 27 * fondo + bruma + agita * 37) * (1 - fresnel)
                    + mapa[pixelCielo] * fresnel * .85 + destello * 236;
                const aguaG = (57 - 22 * fondo + bruma + agita * 35) * (1 - fresnel)
                    + mapa[pixelCielo+1] * fresnel * .79 + destello * 151;
                const aguaB = (72 - 17 * fondo + bruma + agita * 37) * (1 - fresnel)
                    + mapa[pixelCielo+2] * fresnel * .88 + destello * 72;
                const arenaR = 57 + humedad * (34 + reflejo * 11) + micro;
                const arenaG = 39 + humedad * (24 + reflejo * 7) + micro;
                const arenaB = 35 + humedad * 18 + micro;
                data[i] = aguaR * (1 - arena) + arenaR * arena + espuma * 92;
                data[i+1] = aguaG * (1 - arena) + arenaG * arena + espuma * 78;
                data[i+2] = aguaB * (1 - arena) + arenaB * arena + espuma * 82;
                data[i+3] = 255;
            }
        }
        pincelAgua.putImageData(muestraAgua, 0, 0);
        ultimoMar = t;
    }

    function dibujarNubes(t, horizonte) {
        const desplazamiento = deriva(t);
        for (const nube of nubes) {
            const w = ancho * nube.ancho;
            const h = alto * .114 * nube.espesor;
            const x = ((nube.origen + desplazamiento * .039 / nube.distancia) % 1.9 - .64) * ancho;
            const y = alto * nube.y + Math.sin(t * .15 + nube.origen * 15) * 3.5;
            ctx.save();
            ctx.beginPath();
            ctx.rect(0,0,ancho,horizonte);
            ctx.clip();
            ctx.globalAlpha = .52 + .30 / (1 + nube.distancia);
            ctx.drawImage(texturaNube,x,y,w,h);
            ctx.restore();
        }
    }

    function dibujarEstrellas(t) {
        ctx.fillStyle = "#ffedda";
        for (const estrella of estrellas) {
            const destello = (.5 + .5 * Math.sin(t * estrella.ritmo + estrella.fase)) ** 3;
            const x = estrella.x * ancho;
            const y = estrella.y * alto;
            ctx.globalAlpha = .13 + destello * .79;
            ctx.beginPath();
            ctx.arc(x,y,estrella.radio * (.75 + destello * .43),0,Math.PI*2);
            ctx.fill();
            if (destello > .83 && estrella.radio > 1.25) {
                ctx.globalAlpha *= .56;
                ctx.fillRect(x-4,y-.3,8,.6);
                ctx.fillRect(x-.3,y-4,.6,8);
            }
        }
        ctx.globalAlpha = 1;
    }

    function lluvia(t, horizonte) {
        if (t >= proximo) {
            const n = Math.random() < .6 ? 3 : 2;
            for (let i=0; i<n && meteoros.length<8; i++) {
                    const rapidez = Math.min(ancho, 1050) * azar(.52,1.13);
                const angulo = azar(.24,.57);
                meteoros.push({ inicio:t+i*.18, x:ancho*azar(-.08,.62), y:horizonte*azar(.06,.50),
                    vx: rapidez * Math.cos(angulo), vy: rapidez * Math.sin(angulo),
                    vida:azar(.64,1.21), cola:azar(.13,.24) });
            }
            proximo = t + azar(.52,.98);
        }
        for (let i=meteoros.length-1;i>=0;i--) {
            const { inicio,x,y,vx,vy,vida,cola } = meteoros[i];
            const edad = t-inicio;
            if (edad<=0) continue;
            const bx=x+vx*edad, by=y+vy*edad;
            if (edad>vida || by>horizonte-6) { meteoros.splice(i,1); continue; }
            const previa=Math.max(0,edad-cola);
            const ax=x+vx*previa, ay=y+vy*previa;
            const brillo=Math.min(1,edad*14,(vida-edad)*5);
            ctx.globalAlpha=brillo;
            ctx.strokeStyle=tramoColor(ctx.createLinearGradient(ax,ay,bx,by), [
                [0,"#ffd39800"], [.6,"#ffb87959"], [1,"#fff9dd"]
            ]);
            ctx.lineWidth=1.8;
            ctx.beginPath();
            ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.stroke();
            ctx.fillStyle=tramoColor(ctx.createRadialGradient(bx,by,0,bx,by,8), [
                [0,"#fffada"], [.25,"#ffd4a798"], [1,"#ffb87900"]
            ]);
            ctx.fillRect(bx-8,by-8,16,16);
        }
        ctx.globalAlpha=1;
    }

    function capturarCielo(horizonte) {
        const w = espejo.width;
        const h = espejo.height;
        const color = cieloReflejado.createLinearGradient(0,0,0,h);
        color.addColorStop(0, "#21182e");
        color.addColorStop(.52, "#492c4d");
        color.addColorStop(.82, "#a85d68");
        color.addColorStop(1, "#eaa277");
        cieloReflejado.fillStyle = color;
        cieloReflejado.fillRect(0,0,w,h);
        cieloReflejado.drawImage(cielo, 0,0,cielo.width,Math.round(horizonte * densidadY),0,0,w,h);
        return cieloReflejado.getImageData(0,0,w,h).data;
    }

    function medirPareja() {
        const rect = siluetas.getBoundingClientRect();
        const base = cielo.getBoundingClientRect();
        marcoPareja = { x: rect.left - base.left, y: rect.top - base.top, w: rect.width, h: rect.height };
    }

    function dibujarSiluetas(t) {
        if (!figuras || !pareja.naturalWidth || !siluetas.width) return;
        const w = pareja.naturalWidth;
        const h = pareja.naturalHeight;
        figuras.setTransform(2,0,0,2,0,0);
        figuras.clearRect(0,0,w,h);
        const suavizar = n => {
            const v = Math.max(0, Math.min(1,n));
            return v*v*(3-2*v);
        };
        for (let y=0; y<h; y+=6) {
            const fila = Math.min(6,h-y);
            const verticalPelo = Math.max(0,1-((y-80)/41)**2)**2;
            const verticalVestido = suavizar((y-205)/110) * suavizar((350-y)/47);
            const verticalCamisa = Math.max(0,1-((y-161)/65)**2)**2;
            // La ráfaga viaja por el mechón desde la raíz hasta la punta.
            const mover = x => {
                const punta = suavizar((x-218)/57);
                const retardo = t-.12-punta*.31;
                const pelo = verticalPelo * punta * punta * (11*(brisa(retardo)-.36)
                    + brisa(retardo)*2.5*Math.sin(retardo*6.7-y*.13));
                const lado = suavizar((x-184)/74);
                const onda = t-.39-(y-205)*.007;
                const vestido = verticalVestido * lado * (15*(brisa(onda)-.42)
                    + brisa(onda)*3.8*Math.sin(onda*3.8-x*.058));
                const camisa = verticalCamisa * Math.max(0,1-((x-37)/42)**2)**2
                    * (brisa(t-.53)-.51)*7;
                return pelo+vestido+camisa;
            };
            let izq = mover(0);
            for (let x=0; x<w; x+=16) {
                const celda = Math.min(16,w-x);
                const der = x+celda+mover(x+celda);
                figuras.drawImage(pareja,x,y,celda,fila,izq,y,der-izq+(der<w?.25:0),fila);
                izq = der;
            }
        }
        atardecer.classList.add("siluetas-ready");
    }

    function perfilCosta(u) {
        return .665 - .09 * Math.exp(-((u - .5) ** 2) * 15)
            + .022 * Math.sin(u * 10.4) + .015 * Math.sin(u * 22);
    }

    function costaEn(u,t) {
        const pulso = .023 * Math.sin(t*1.13) + .013 * Math.sin(t*1.93+.35);
        return perfilCosta(u)+pulso*(.70+.30*Math.sin(u*13))+.012*Math.sin(u*32-t*1.64);
    }

    function faseOla(t,fase) {
        const ciclo = t/8.2+fase;
        return { numero: Math.floor(ciclo), avance: ciclo%1 };
    }

    function posicionOla(ola,u,costa) {
        const diferencia = costa-.13;
        const entrada = ola.avance**1.32;
        return .13 + diferencia*entrada
            + Math.sin(u*8.1+ola.numero*2.6)*.019*Math.sin(Math.PI*entrada);
    }

    function dibujarSalpicaduras(t,horizonte) {
        const profundidad = alto-horizonte;
        for (const [i,fase] of frentes.entries()) {
            const ola = faseOla(t,fase);
            const anterior = olaAnterior[i];
            olaAnterior[i] = ola;
            if (!anterior || anterior.numero !== ola.numero || anterior.avance >= .968 || ola.avance < .968) continue;

            // La cresta se deshace en gotas justo antes de que la espuma alcance su máximo.
            for (let grupo=0;grupo<5;grupo++) {
                const u = (grupo+azar(.18,.82))/5;
                const p = posicionOla(ola,u,costaEn(u,t));
                for (let j=0;j<7 && charcos.length<84;j++) {
                    charcos.push({
                        tiempo:t+azar(0,.15), u:u+azar(-.017,.017), p:p+azar(-.007,.011),
                        vx:azar(-.10,.10), vy:azar(.055,.15), radio:azar(.72,1.65),
                        aceleracion: .57
                    });
                }
            }
        }

        for (let i=charcos.length-1;i>=0;i--) {
            const gota = charcos[i];
            const dt = t-gota.tiempo;
            if (dt<0) continue;
            const subida = gota.vy*dt-gota.aceleracion*.5*dt*dt;
            if (subida<0) {
                charcos.splice(i,1);
                continue;
            }
            const x = (gota.u+gota.vx*dt)*ancho;
            const y = horizonte+(gota.p-subida+dt*.012)*profundidad;
            ctx.globalAlpha = Math.min(1,dt*32)*Math.max(0,1-dt*.95)*.83;
            ctx.fillStyle = "#ffead8";
            ctx.beginPath();
            ctx.ellipse(x,y,gota.radio,gota.radio*.72,0,0,Math.PI*2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    function proyectarSombras(sol, horizonte) {
        if (!marcoPareja?.h || !pareja.naturalWidth || !pincelSombra || !mascaraSombra.width) return;
        const { x, y, w, h } = marcoPareja;
        const anchoMascara = mascaraSombra.width;
        const altoMascara = mascaraSombra.height;
        const pies = y + h * .987;
        const centro = x + w * .5;
        const alturaLuz = Math.max(0,(horizonte-sol.y*alto)/alto);
        const direccion = (centro/ancho-sol.x);
        const inclinacion = Math.atan2(alturaLuz,.53);
        const alcance = Math.min(h * .125 / Math.max(.13, Math.tan(inclinacion)), (alto-pies)*.90);
        const corrida = direccion * alcance * .96;
        const inicioArena = pies - h * .009;

        if (sol.visible > .015) {
            pincelSombra.clearRect(0,0,anchoMascara,altoMascara);
            pincelSombra.drawImage(siluetas,0,0);
            pincelSombra.globalCompositeOperation = "source-in";
            const tono = pincelSombra.createLinearGradient(0,0,0,altoMascara);
            tono.addColorStop(0,"#110c2400");
            tono.addColorStop(.36,"#110c2460");
            tono.addColorStop(1,"#100b1ed9");
            pincelSombra.fillStyle = tono;
            pincelSombra.fillRect(0,0,anchoMascara,altoMascara);
            pincelSombra.globalCompositeOperation = "source-over";
            ctx.save();
            // La luz viene del horizonte: la sombra sale de los pies hacia el primer plano.
            ctx.beginPath();
            ctx.rect(0,inicioArena,ancho,alto-inicioArena);
            ctx.clip();
            ctx.globalAlpha = sol.visible * .69;
            ctx.transform(1,0,-corrida/h,-alcance/h,x+corrida,pies+alcance);
            ctx.drawImage(mascaraSombra,0,0,w,h);
            ctx.restore();
        }

        for (const pie of [.125,.315,.688,.804]) {
            const px = x+w*pie;
            const radio = Math.max(5,w*.066);
            const sombra = ctx.createRadialGradient(0,0,0,0,0,1);
            sombra.addColorStop(0,"#0e091bd8");
            sombra.addColorStop(.53,"#110c2485");
            sombra.addColorStop(1,"#110c2400");
            ctx.save();
            ctx.translate(px,pies);
            ctx.scale(radio,radio*.23);
            ctx.fillStyle = sombra;
            ctx.fillRect(-1,-1,2,2);
            ctx.restore();
        }
    }

    function pintar() {
        const h = alto * horizonteRelativo;
        ctx.setTransform(densidadX,0,0,densidadY,0,0);
        ctx.clearRect(0,0,ancho,alto);
        dibujarCrepusculo(tiempo, h);
        dibujarEstrellas(tiempo);
        const sol = dibujarSol(tiempo,h);
        dibujarNubes(tiempo,h);
        dibujarMar(tiempo,sol,h);
        ctx.drawImage(agua, 0, h, ancho, alto - h);
        dibujarSiluetas(tiempo);
        proyectarSombras(sol, h);
        dibujarSalpicaduras(tiempo,h);
        lluvia(tiempo,h);
    }

    function latir(ahora) {
        raf = requestAnimationFrame(latir);
        if (!anterior) anterior = ahora - 34;
        const delta=ahora-anterior;
        if (delta<31) return;
        tiempo+=Math.min(delta,85)/1000;
        anterior=ahora;
        pintar();
    }

    function actualizar() {
        cancelAnimationFrame(raf);
        anterior=0;
        if (!ctx || atardecer.hidden || document.hidden) return;
        if (!redimensionar()) return;
        if (figuras && pareja.naturalWidth && siluetas.width !== pareja.naturalWidth * 2) {
            siluetas.width = pareja.naturalWidth * 2;
            siluetas.height = pareja.naturalHeight * 2;
            mascaraSombra.width = siluetas.width;
            mascaraSombra.height = siluetas.height;
            medirPareja();
        }
        if (colocarAlAbrir) {
            colocarEstrellasGrandes();
            colocarAlAbrir = false;
        }
        pintar();
        if (!reduce.matches) raf=requestAnimationFrame(latir);
    }

    function abrir() {
        if (!pareja.hasAttribute("src")) pareja.src="data:image/webp;base64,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";
        sembrarCielo();
        colocarAlAbrir = true;
        tiempo=0;
        proximo=.4;
        meteoros.length=0;
        charcos.length=0;
        olaAnterior=[];
        actualizar();
    }

    pareja.addEventListener("load", actualizar);
    if (ctx) texturaNube=crearNube();
    window.addEventListener("resize",actualizar,{ passive:true });
    document.fonts?.ready.then(() => {
        colocarAlAbrir = true;
        actualizar();
    });
    document.addEventListener("visibilitychange",actualizar);
    reduce.addEventListener("change",actualizar);
    return { abrir,actualizar };
})();
