
$(function () {

    /* =====================================================
       MODAL 1: elegir cóctel
       ===================================================== */


    $('#modal-cocteles .modal__opcion').on('click', function () {
        $('#modal-cocteles .modal__opcion').removeClass('modal__opcion--activa');
        $(this).addClass('modal__opcion--activa');
    });


    /* =====================================================
       API DE CÓCTELES (modal 1 → modal 2)
       ===================================================== */

    const API_COCTELES = 'https://www.thecocktaildb.com/api/json/v1/1/';
    const coctelesDisponibles = ['Espresso Martini', 'Non_Alcoholic', 'Mojito'];

        const fotosCocteles = {
        'Espresso Martini': 'img/espresso-martini.png',
        'Mojito': 'img/mojito.png',
        'Non_Alcoholic': 'img/pina-colada.png'
    };


    let coctelElegido = '';


    function mostrarCoctel(bebida) {
        coctelElegido = bebida.strDrink;

        $('#coctel-foto').attr('src', bebida.strDrinkThumb).attr('alt', bebida.strDrink);
        $('#coctel-nombre').text(bebida.strDrink);
        $('#coctel-vaso').text(bebida.strGlass);
        $('#coctel-alcohol').text(bebida.strAlcoholic === 'Alcoholic' ? 'Con alcohol' : 'Sin alcohol');
        $('#coctel-categoria').text(bebida.strCategory);

        const ingredientes = [];
        for (let i = 1; i <= 15; i++) {
            const ingrediente = bebida['strIngredient' + i];
            if (ingrediente) {
                ingredientes.push(ingrediente);
            }
        }
        $('#coctel-ingredientes').text(ingredientes.join(', ') + '.');

    
        $('#modal-cocteles').removeClass('modal--activa');
        $('#modal-detalle').addClass('modal--activa');
    }

  
    $('#btn-buscar-coctel').on('click', function () {
        const coctel = $('#modal-cocteles .modal__opcion--activa').data('coctel');

    
        if (!coctelesDisponibles.includes(coctel)) {
            return;
        }

        if (coctel === 'Non_Alcoholic') {
           
            $.getJSON(API_COCTELES + 'lookup.php?i=17207', function (datos) {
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
                mostrarCoctel(bebida);
            });
        } else {

            $.getJSON(API_COCTELES + 'search.php?s=' + encodeURIComponent(coctel), function (datos) {
                const bebida = datos.drinks[0];                
                bebida.strDrinkThumb = fotosCocteles[coctel];   
                mostrarCoctel(bebida); 
            });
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
            return;
        }

        const genero = $opcion.data('genero');

        window.location.href = 'perfiles.html?coctel=' + encodeURIComponent(coctelElegido)
                             + '&genero=' + genero;
    });

});