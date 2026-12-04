$(document).ready(function () {

    // Desplegable
    $(".menu__titulo").on("click", function (e) {
        e.stopPropagation();
        var $boton = $(this);
        var abierto = $boton.hasClass("abierto");

        $boton.toggleClass("abierto").attr("aria-expanded", !abierto);
        $boton.next(".menu__contenido").stop(true, true).slideToggle("fast");
    });

    // Cerrar el desplegable
    $(document).on("click", function (e) {
        if (!$(e.target).closest(".menu__item").length) {
            $(".menu__titulo").removeClass("abierto").attr("aria-expanded", "false");
            $(".menu__contenido").slideUp("fast");
        }
    });

    // Menú hamburguesa en móvil
    $(".menu-btn").on("click", function () {
        $(".menu").stop(true, true).slideToggle(200);
        $(this).find("i").toggleClass("fa-bars fa-xmark");
    });

    // Restablecer el menú al volver a pantalla de escritorio
    $(window).on("resize", function () {
        if ($(window).width() > 768) {
            $(".menu").removeAttr("style");
            $(".menu-btn i").removeClass("fa-xmark").addClass("fa-bars");
        }
    });

});