$(function () {

       /* =====================================================
       MODAL 1: elegir cóctel (solo 3 disponibles)
       ===================================================== */
    const COCTELES_ACTIVOS = ['Espresso Martini', 'Mojito', 'Non_Alcoholic'];

    // Marca las demás como no disponibles
    $('#modal-cocteles .modal__opcion').each(function () {
        if (!COCTELES_ACTIVOS.includes($(this).data('coctel'))) {
            $(this).addClass('modal__opcion--inactiva').attr('aria-disabled', 'true');
        }
    });

    $('#modal-cocteles .modal__opcion').on('click', function () {
        if (!COCTELES_ACTIVOS.includes($(this).data('coctel'))) return;   // no hace nada

        $('#modal-cocteles .modal__opcion').removeClass('modal__opcion--activa');
        $(this).addClass('modal__opcion--activa');
    });

    /* =====================================================
       API DE CÓCTELES (modal 1 → modal 2)
       ===================================================== */
    const API_COCTELES = 'https://www.thecocktaildb.com/api/json/v1/1/';

    const fotosCocteles = {
        'Espresso Martini': 'img/espresso-martini.png',
        'Mojito': 'img/mojito.png',
        'Non_Alcoholic': 'img/pina-colada.png'
    };

    let coctelElegido = '';

    function mostrarCoctel(bebida) {
        coctelElegido = bebida.strDrink;

        $('#coctel-foto').attr('src', bebida.strDrinkThumb).attr('alt', bebida.strDrink);
        $('#coctel-foto').toggle(!!bebida.strDrinkThumb);
        $('#coctel-nombre').text(bebida.strDrink);
        $('#coctel-vaso').text(bebida.strGlass || 'Vaso clásico');
        $('#coctel-alcohol').text(bebida.strAlcoholic === 'Alcoholic' ? 'Con alcohol' : 'Sin alcohol');
        $('#coctel-categoria').text(bebida.strCategory || 'Cocktail');

        const ingredientes = [];
        for (let i = 1; i <= 15; i++) {
            const ingrediente = bebida['strIngredient' + i];
            if (ingrediente) {
                ingredientes.push(ingrediente);
            }
        }
       $('#coctel-ingredientes').text(ingredientes.length ? ingredientes.join(', ') + '.' : 'Consúltalo en la carta del bar.');  

        $('#modal-cocteles').removeClass('modal--activa');
        $('#modal-detalle').addClass('modal--activa');
    }

       // Pide a la API con un máximo de 4 segundos
    function pedirApi(url, alExito, alFallo) {
        $.ajax({ url: API_COCTELES + url, dataType: 'json', timeout: 4000 })
            .done(alExito)
            .fail(alFallo);
    }

    // Datos mínimos para seguir con el cuestionario si la API no responde
    function coctelDeRespaldo(clave, nombre) {
        return {
            strDrink: clave === 'Non_Alcoholic' ? 'Piña Colada 0,0' : nombre,
            strDrinkThumb: fotosCocteles[clave] || '',
            strGlass: 'Vaso clásico',
            strAlcoholic: clave === 'Non_Alcoholic' ? 'Non alcoholic' : 'Alcoholic',
            strCategory: 'Cocktail'
        };
    }

    $('#btn-buscar-coctel').on('click', function () {
        const $activo = $('#modal-cocteles .modal__opcion--activa');
        const coctel = $activo.data('coctel');

        if (!coctel) {
            alert('Selecciona primero un cóctel de la lista.');
            return;
        }

        const nombre = $activo.text().trim();
        const $boton = $(this).prop('disabled', true).text('Buscando...');

        function terminar() {
            $boton.prop('disabled', false).text('Buscar');
        }

        function respaldo() {
            let clave = coctel;
            let nombreFinal = nombre;

            if (coctel === 'random') {
                const $otros = $('#modal-cocteles .modal__opcion').not('[data-coctel="random"]');
                const $uno = $otros.eq(Math.floor(Math.random() * $otros.length));
                clave = $uno.data('coctel');
                nombreFinal = $uno.text().trim();
            }

            terminar();
            mostrarCoctel(coctelDeRespaldo(clave, nombreFinal));
        }

        if (coctel === 'Non_Alcoholic') {
            pedirApi('lookup.php?i=17207', function (datos) {
                if (!datos.drinks) { respaldo(); return; }
                const bebida = datos.drinks[0];
                bebida.strDrink = 'Piña Colada 0,0';
                bebida.strAlcoholic = 'Non alcoholic';

                for (let i = 1; i <= 15; i++) {
                    const ingrediente = bebida['strIngredient' + i];
                    if (ingrediente && ingrediente.toLowerCase().includes('rum')) {
                        bebida['strIngredient' + i] = null;
                    }
                }
                bebida.strDrinkThumb = fotosCocteles[coctel];
                terminar();
                mostrarCoctel(bebida);
            }, respaldo);

        } else if (coctel === 'random') {
            pedirApi('random.php', function (datos) {
                if (!datos.drinks) { respaldo(); return; }
                terminar();
                mostrarCoctel(datos.drinks[0]);
            }, respaldo);

        } else {
            pedirApi('search.php?s=' + encodeURIComponent(coctel), function (datos) {
                if (!datos.drinks || datos.drinks.length === 0) {
                    respaldo();
                    return;
                }
                const bebida = datos.drinks[0];
                if (fotosCocteles[coctel]) {
                    bebida.strDrinkThumb = fotosCocteles[coctel];
                }
                terminar();
                mostrarCoctel(bebida);
            }, respaldo);
        }
    });

    /* =====================================================
       MODAL 2 → MODAL 3
       ===================================================== */
    $('#btn-pedir').on('click', function () {
        $('#modal-detalle').removeClass('modal--activa');
        $('#modal-genero').addClass('modal--activa');
    });

    /* =====================================================
       MODAL 3: elegir con quién brindar
       ===================================================== */
    $('#modal-genero .modal__opcion').on('click', function () {
        $('#modal-genero .modal__opcion').removeClass('modal__opcion--activa');
        $(this).addClass('modal__opcion--activa');
    });

    $('#btn-buscar-matches').on('click', function () {
        const $opcion = $('#modal-genero .modal__opcion--activa');

        if ($opcion.length === 0) {
            alert('Elige con quién quieres brindar.');
            return;
        }

        const genero = $opcion.data('genero');

        window.location.href = 'perfiles.html?coctel=' + encodeURIComponent(coctelElegido)
                             + '&genero=' + genero;
    });

});