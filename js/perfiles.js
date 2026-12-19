$(function () {

    // 1. LEER EL CÓCTEL Y EL GÉNERO DE LA DIRECCIÓN
    const parametros = new URLSearchParams(window.location.search);
    const coctel = parametros.get('coctel') || 'lo mismo';
    const genero = parametros.get('genero') || '';


    // 2. VARIABLES
    const API_PERFILES = 'https://randomuser.me/api/?nat=es&results=9&gender=';

    let perfiles = [];
    let actual = 0;


    // 3. FUNCIONES
    function quitarTildes(texto) {
        return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    function crearPerfiles(usuarios, tipo) {
        return usuarios.map(function (usuario, i) {
            const nombre = usuario.name.first;
            const apellido = usuario.name.last;

            return {
                foto: 'img/' + tipo + (i + 1) + '.png',
                nombre: nombre,
                edad: 21 + (usuario.dob.age % 15),
                ciudad: usuario.location.city,
                usuario: '@' + quitarTildes(nombre + apellido).toLowerCase().replace(/\s+/g, '')
            };
        });
    }

    function mostrarPerfil() {
        const perfil = perfiles[actual];

        $('#perfil-foto').attr('src', perfil.foto).attr('alt', perfil.nombre);
        $('#perfil-lugar').text('España, ' + perfil.ciudad + '.');
        $('#perfil-nombre').text(perfil.nombre);
        $('#perfil-edad').text(perfil.edad);
        $('#perfil-usuario').text(perfil.usuario);
        $('#perfil-coctel').text(coctel);

        const matchesGuardados = JSON.parse(localStorage.getItem('amaroMatches')) || [];
        const yaEsMatch = matchesGuardados.some(function (m) {
            return m.usuario === perfil.usuario;
        });

        if (yaEsMatch) {
            $('#perfil-mensaje').show();
            $('#btn-invitar').text('¡Brindis enviado!');
        } else {
            $('#perfil-mensaje').hide();
            $('#btn-invitar').text('Invitar a una ronda');
        }
    }


    // 4. PEDIR LOS PERFILES A RANDOMUSER.ME
    if (genero === 'female') {
        $.getJSON(API_PERFILES + 'female', function (datos) {
            perfiles = crearPerfiles(datos.results, 'mujer');
            mostrarPerfil();
        });

    } else if (genero === 'male') {
        $.getJSON(API_PERFILES + 'male', function (datos) {
            perfiles = crearPerfiles(datos.results, 'hombre');
            mostrarPerfil();
        });

    } else {
        $.when(
            $.getJSON(API_PERFILES + 'female'),
            $.getJSON(API_PERFILES + 'male')
        ).done(function (respuestaMujeres, respuestaHombres) {
            const mujeres = crearPerfiles(respuestaMujeres[0].results, 'mujer');
            const hombres = crearPerfiles(respuestaHombres[0].results, 'hombre');

            perfiles = [];
            for (let i = 0; i < 9; i++) {
                perfiles.push(mujeres[i], hombres[i]);
            }
            mostrarPerfil();
        });
    }


    // 5. BOTONES CON ANIMACIÓN DE DESLIZADO
    let animando = false;
    const $tarjeta = $('.tarjeta');

    function cambiarPerfilConAnimacion(direccion) {
        if (perfiles.length === 0 || animando) return;
        animando = true;

        const claseSalida = direccion === 'siguiente' ? 'tarjeta--izq' : 'tarjeta--der';
        const claseEntrada = direccion === 'siguiente' ? 'tarjeta--der' : 'tarjeta--izq';

        $tarjeta.addClass(claseSalida);

        setTimeout(function () {
            if (direccion === 'siguiente') {
                actual = (actual + 1) % perfiles.length;
            } else {
                actual = (actual - 1 + perfiles.length) % perfiles.length;
            }
            mostrarPerfil();

            $tarjeta
                .addClass('tarjeta--sin-transicion')
                .removeClass(claseSalida)
                .addClass(claseEntrada);

            void $tarjeta[0].offsetWidth;

            $tarjeta.removeClass('tarjeta--sin-transicion ' + claseEntrada);

            setTimeout(function () {
                animando = false;
            }, 320);
        }, 260);
    }

    $('#flecha-siguiente, #btn-descartar').on('click', function () {
        cambiarPerfilConAnimacion('siguiente');
    });

    $('#flecha-anterior').on('click', function () {
        cambiarPerfilConAnimacion('anterior');
    });

    // AQUÍ VA EL BLOQUE QUE BUSCABAS: guardar match y sumar +1 al contador
    $('#btn-invitar').on('click', function () {
        if (perfiles.length === 0) return;

        const perfil = perfiles[actual];
        const matchesGuardados = JSON.parse(localStorage.getItem('amaroMatches')) || [];

        const yaExiste = matchesGuardados.some(function (m) {
            return m.usuario === perfil.usuario;
        });

        if (!yaExiste) {
            matchesGuardados.push({
                foto: perfil.foto,
                nombre: perfil.nombre,
                edad: perfil.edad,
                ciudad: perfil.ciudad,
                usuario: perfil.usuario,
                coctel: coctel
            });

            localStorage.setItem('amaroMatches', JSON.stringify(matchesGuardados));
            $('#contador-matches').text(matchesGuardados.length);
        }

        $('#btn-invitar').text('¡Brindis enviado!');
        $('#perfil-mensaje').stop(true, true).fadeIn(300);
    });

});