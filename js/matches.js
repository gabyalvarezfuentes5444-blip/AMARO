const carrusel = document.getElementById('carrusel-matches');
const pista = document.getElementById('matches-pista');
const vacio = document.getElementById('matches-vacio');
const btnPrev = document.getElementById('match-anterior');
const btnNext = document.getElementById('match-siguiente');

const matches = leerMatches();
let actual = 0;
let slides = [];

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

function pintar() {
    slides.forEach((s, i) => {
        const pos = i - actual;
        s.style.setProperty('--pos', pos);
        s.style.zIndex = 10 - Math.abs(pos);
        s.classList.toggle('match--activa', pos === 0);
        s.classList.toggle('match--oculta', Math.abs(pos) > 1);
        s.querySelector('.match__boton').textContent = pos === 0 ? 'Concretar cita' : 'Ver cita';
    });
    btnPrev.style.visibility = actual === 0 ? 'hidden' : 'visible';
    btnNext.style.visibility = actual === slides.length - 1 ? 'hidden' : 'visible';
}

function mover(delta) {
    const nuevo = actual + delta;
    if (nuevo < 0 || nuevo > slides.length - 1) return;
    actual = nuevo;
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