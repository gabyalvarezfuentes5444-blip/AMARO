const carrusel = document.getElementById('carrusel-matches');
const pista = document.getElementById('matches-pista');
const vacio = document.getElementById('matches-vacio');
const btnPrev = document.getElementById('match-anterior');
const btnNext = document.getElementById('match-siguiente');

const matches = leerMatches();
let actual = 0;
let slides = [];
const DURACION = 350;   // ms del fundido
const PAUSA = 120; 
function crear(etiqueta, clase, texto) {
    const e = document.createElement(etiqueta);
    e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
}

function crearTarjeta(m, i) {
    const art = crear('article', 'match');

    const foto = crear('img', 'match__foto');
    foto.src = m.foto;
    foto.alt = m.nombre;

    const info = crear('div', 'match__info');
    const nombre = crear('h2', 'match__nombre', m.nombre + ' ');
    nombre.appendChild(crear('span', 'match__edad', m.edad));

    const texto = crear('p', 'match__texto', m.usuario + ' también pide ' + m.coctel + '.');
    const boton = crear('button', 'match__boton', 'Ver cita');
    boton.type = 'button';

    info.append(crear('p', 'match__lugar', m.lugar), nombre, texto, boton);
    art.append(foto, info);

    art.addEventListener('click', () => {
        if (i !== actual) {
            actual = i;
            pintar();
        }
    });

    boton.addEventListener('click', () => {
        if (i === actual) window.location.href = 'citas.html';
    });

    return art;
}

function posicionRelativa(i) {
    const n = slides.length;
    let d = ((i - actual) % n + n) % n;   // distancia circular: 0..n-1
    if (d > n / 2) d -= n;                // pasa a negativo si está "detrás"
    return d;
}

function limpiarAnimacion(s) {
    if (s._anim) {
        s._anim.onfinish = null;
        s._anim.cancel();
        s._anim = null;
    }
    s.style.transition = '';
}

// Coloca la tarjeta en su sitio sin que se deslice
function colocar(s, pos) {
    s.style.transition = 'none';
    s.style.setProperty('--pos', pos);
    s.style.zIndex = 10 - Math.abs(pos);
    s.classList.toggle('match--oculta', Math.abs(pos) > 1);
    void s.offsetWidth;
    s.style.transition = '';
}

// Fundido de salida
function salir(s, alTerminar) {
    s.style.zIndex = 1;
    s.style.transition = 'none';
    const a = s.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: DURACION, easing: 'ease', fill: 'forwards' }
    );
    s._anim = a;
    a.onfinish = () => {
        alTerminar();
        a.cancel();
        if (s._anim === a) s._anim = null;
    };
}

// Fundido de entrada
function entrar(s, retraso) {
    s._anim = s.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: DURACION, delay: retraso, easing: 'ease', fill: 'backwards' }
    );
}

function pintar() {
    slides.forEach((s, i) => {
        const pos = posicionRelativa(i);
        const previa = s.dataset.pos === undefined ? pos : Number(s.dataset.pos);
        s.dataset.pos = pos;

        s.classList.toggle('match--activa', pos === 0);
        s.querySelector('.match__boton').textContent = pos === 0 ? 'Concretar cita' : 'Ver cita';

        limpiarAnimacion(s);

        const eraVisible = Math.abs(previa) <= 1;
        const seraVisible = Math.abs(pos) <= 1;
        const vuelta = eraVisible && seraVisible && Math.abs(pos - previa) > 1;

        if (eraVisible && !seraVisible) {
            salir(s, () => colocar(s, pos));
        } else if (vuelta) {
            salir(s, () => {
                colocar(s, pos);
                entrar(s, PAUSA);
            });
        } else if (!eraVisible && seraVisible) {
            colocar(s, pos);
            entrar(s, DURACION / 2);
        } else if (!seraVisible) {
            colocar(s, pos);
        } else {
            s.style.setProperty('--pos', pos);
            s.style.zIndex = 10 - Math.abs(pos);
        }
    });

    const visibilidad = slides.length > 1 ? 'visible' : 'hidden';
    btnPrev.style.visibility = visibilidad;
    btnNext.style.visibility = visibilidad;
}   
function mover(delta) {
    const n = slides.length;
    if (n < 2) return;
    actual = (actual + delta + n) % n;
    pintar();
}



if (matches.length === 0) {
    vacio.hidden = false;
} else {
    carrusel.hidden = false;
    slides = matches.map(crearTarjeta);
    slides.forEach((s) => pista.appendChild(s));
    pintar();
}

btnPrev.addEventListener('click', () => mover(-1));
btnNext.addEventListener('click', () => mover(1));

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mover(-1);
    if (e.key === 'ArrowRight') mover(1);
});

// Deslizar con el dedo en móvil
let inicioX = null;
carrusel.addEventListener('touchstart', (e) => { inicioX = e.touches[0].clientX; }, { passive: true });
carrusel.addEventListener('touchend', (e) => {
    if (inicioX === null) return;
    const dx = e.changedTouches[0].clientX - inicioX;
    if (Math.abs(dx) > 40) mover(dx < 0 ? 1 : -1);
    inicioX = null;
});