const CLAVE_MATCHES = 'amaroMatches';

function leerMatches() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_MATCHES)) || [];
    } catch (e) {
        return [];
    }
}

function guardarMatch(perfil) {
    const lista = leerMatches();
    if (!lista.some((m) => m.usuario === perfil.usuario)) {
        lista.push(perfil);
        localStorage.setItem(CLAVE_MATCHES, JSON.stringify(lista));
    }
    actualizarContador();
}

function actualizarContador() {
    const contador = document.getElementById('contador-matches');
    if (contador) contador.textContent = leerMatches().length;
}

document.addEventListener('DOMContentLoaded', actualizarContador);