$(function () {

    // 1. LEER EL CÓCTEL Y EL GÉNERO DE LA URL
    const parametros = new URLSearchParams(window.location.search);
    const coctel = parametros.get('coctel') || 'lo mismo';
    const genero = (parametros.get('genero') || '').toLowerCase();

    // 2. si RandomUser falla o tarda
    const API_PERFILES = 'https://randomuser.me/api/?nat=es&results=9&gender=';

    let perfiles = [];
    let actual = 0;

    const respaldoMujeres = [
        { foto: 'img/mujer1.png', nombre: 'Victoria', edad: 25, ciudad: 'Madrid', usuario: '@victoriasanchez' },
        { foto: 'img/mujer2.png', nombre: 'Lucía', edad: 24, ciudad: 'Barcelona', usuario: '@luciarodriguez' },
        { foto: 'img/mujer3.png', nombre: 'Julia', edad: 27, ciudad: 'Valencia', usuario: '@juliaromero' },
        { foto: 'img/mujer4.png', nombre: 'Elena', edad: 26, ciudad: 'Sevilla', usuario: '@elenamartin' },
        { foto: 'img/mujer5.png', nombre: 'Sofía', edad: 23, ciudad: 'Bilbao', usuario: '@sofiagarcia' },
        { foto: 'img/mujer6.png', nombre: 'Carmen', edad: 28, ciudad: 'Málaga', usuario: '@carmenlopez' }
    ];

    const respaldoHombres = [
        { foto: 'img/hombre1.png', nombre: 'Cristian', edad: 29, ciudad: 'Madrid', usuario: '@cristianmartinez' },
        { foto: 'img/hombre2.png', nombre: 'Hugo', edad: 26, ciudad: 'Barcelona', usuario: '@hugoruiz' },
        { foto: 'img/hombre3.png', nombre: 'Daniel', edad: 27, ciudad: 'Valencia', usuario: '@danieltorres' },
        { foto: 'img/hombre4.png', nombre: 'Pablo', edad: 25, ciudad: 'Sevilla', usuario: '@pablodiaz' },
        { foto: 'img/hombre5.png', nombre: 'Álvaro', edad: 30, ciudad: 'Bilbao', usuario: '@alvaromoreno' },
        { foto: 'img/hombre6.png', nombre: 'Mateo', edad: 24, ciudad: 'Málaga', usuario: '@mateogomez' }
    ];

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

    function mostrarSinResultados() {
        $('.perfiles__carrusel').hide();
        $('#perfiles-vacio').show();
    }

    function usarRespaldo() {
        if (genero === 'female') {
            perfiles = respaldoMujeres;
        } else if (genero === 'male') {
            perfiles = respaldoHombres;
        } else {
            perfiles = [];
            for (let i = 0; i < respaldoMujeres.length; i++) {
                perfiles.push(respaldoMujeres[i], respaldoHombres[i]);
            }
        }
        mostrarPerfil();
    }

    function mostrarPerfil() {
        if (perfiles.length === 0) {
            mostrarSinResultados();
            return;
        }

        $('.perfiles__carrusel').show();
        $('#perfiles-vacio').hide();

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

    function pedirGenero(g) {
        return $.ajax({
            url: API_PERFILES + g,
            dataType: 'json',
            timeout: 3500
        });
    }

    // 4. CARGAR PERFILES SEGÚN EL FILTRO
    if (genero === 'female') {
        pedirGenero('female')
            .done(function (datos) {
                if (!datos || !datos.results || datos.results.length === 0) {
                    usarRespaldo();
                    return;
                }
                perfiles = crearPerfiles(datos.results, 'mujer');
                mostrarPerfil();
            })
            .fail(usarRespaldo);

    } else if (genero === 'male') {
        pedirGenero('male')
            .done(function (datos) {
                if (!datos || !datos.results || datos.results.length === 0) {
                    usarRespaldo();
                    return;
                }
                perfiles = crearPerfiles(datos.results, 'hombre');
                mostrarPerfil();
            })
            .fail(usarRespaldo);

    } else {
        $.when(pedirGenero('female'), pedirGenero('male'))
            .done(function (respMujeres, respHombres) {
                const datosM = respMujeres[0];
                const datosH = respHombres[0];
                const mujeres = (datosM && datosM.results) ? crearPerfiles(datosM.results, 'mujer') : [];
                const hombres = (datosH && datosH.results) ? crearPerfiles(datosH.results, 'hombre') : [];
                const total = Math.min(mujeres.length, hombres.length);

                if (total === 0) {
                    usarRespaldo();
                    return;
                }

                perfiles = [];
                for (let i = 0; i < total; i++) {
                    perfiles.push(mujeres[i], hombres[i]);
                }
                mostrarPerfil();
            })
            .fail(usarRespaldo);
    }

    // 5. BOTONES CON ANIMACIÓN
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