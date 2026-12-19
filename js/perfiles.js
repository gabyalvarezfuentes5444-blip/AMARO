$(function () {

    
    // 1. LEER EL CÓCTEL Y EL GÉNERO DE LA DIRECCIÓN

    const parametros = new URLSearchParams(window.location.search);
    const coctel = parametros.get('coctel') || 'lo mismo';
    const genero = parametros.get('genero') || '';   



    // 2. VARIABLES

    const API_PERFILES = 'https://randomuser.me/api/?nat=es&results=9&gender=';

    let perfiles = [];   
    let actual = 0;     


    //  3. FUNCIONES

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

        $('#perfil-mensaje').hide();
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



    // 5. BOTONES


    $('#flecha-siguiente, #btn-descartar').on('click', function () {
        if (perfiles.length === 0) return;
        actual = (actual + 1) % perfiles.length;     
        mostrarPerfil();
    });

  
    $('#flecha-anterior').on('click', function () {
        if (perfiles.length === 0) return;
        actual = (actual - 1 + perfiles.length) % perfiles.length;  
        mostrarPerfil();
    });

    $('#btn-invitar').on('click', function () {
        $('#perfil-mensaje').fadeIn(300);
    });

});