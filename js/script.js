$(document).ready(function () {

    // ================= 1. MENÚ DESPLEGABLE Y HAMBURGUESA =================
    $(".menu__titulo").on("click", function (e) {
        e.stopPropagation();
        var $boton = $(this);
        var abierto = $boton.hasClass("abierto");

        $boton.toggleClass("abierto").attr("aria-expanded", !abierto);
        $boton.next(".menu__contenido").stop(true, true).slideToggle("fast");
    });

    $(document).on("click", function (e) {
        if (!$(e.target).closest(".menu__item").length) {
            $(".menu__titulo").removeClass("abierto").attr("aria-expanded", "false");
            $(".menu__contenido").slideUp("fast");
        }
    });

    $(".menu-btn").on("click", function () {
        $(".menu").stop(true, true).slideToggle(200);
        $(this).find("i").toggleClass("fa-bars fa-xmark");
    });

    $(window).on("resize", function () {
        if ($(window).width() > 768) {
            $(".menu").removeAttr("style");
            $(".menu-btn i").removeClass("fa-xmark").addClass("fa-bars");
        }
    });

    // ================= 2. CARRUSEL HERO (7 FOTOS, MISMA DINÁMICA) =================
    var slides = $(".slide");
    var botonNext = $("#siguiente");
    var botonPrev = $("#anterior");
    var total = slides.length;
    var actual = 0;

    if (total > 0) {
        function mostrar(indiceSlide) {
            slides.eq(actual).stop(true, true).fadeOut(400);
            actual = indiceSlide;
            slides.eq(actual).stop(true, true).fadeIn(400);
        }

        function siguiente() {
            var n = actual + 1;
            if (n === total) {
                n = 0;
            }
            mostrar(n);
        }

        function anterior() {
            var n = actual - 1;
            if (n < 0) {
                n = total - 1;
            }
            mostrar(n);
        }

        var automatico = setInterval(siguiente, 3000);
        var espera;

        function pausar() {
            clearInterval(automatico);
            clearTimeout(espera);

            espera = setTimeout(function () {
                automatico = setInterval(siguiente, 3000);
            }, 5000);
        }

        botonNext.on("click", function () {
            siguiente();
            pausar();
        });

        botonPrev.on("click", function () {
            anterior();
            pausar();
        });
    }

    // ================= 3. MAPA INTERACTIVO CON LEAFLET =================
    var mapa = null;

    if ($("#mapa-bar").length > 0 && typeof L !== "undefined") {
        mapa = L.map("mapa-bar", {
            scrollWheelZoom: false
        }).setView([40.4258, -3.7003], 16);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors"
        }).addTo(mapa);

        var iconoAmaro = L.divIcon({
            className: "amaro-pin",
            html: '<i class="fa-solid fa-location-dot" style="color:#E0342F; font-size:2rem; filter:drop-shadow(0 2px 4px rgba(0,0,0,0.35));"></i>',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32]
        });

        L.marker([40.4258, -3.7003], { icon: iconoAmaro })
            .addTo(mapa)
            .bindPopup("<strong>Amaro Bar</strong><br>C. de San Mateo, 6, Centro, 28004 Madrid");
    }

    // ================= 4. ACORDEONES =================
    $(".acordeon__titulo").on("click", function () {
        var $titulo = $(this);
        var $contenido = $titulo.next(".acordeon__contenido");
        var estaAbierto = $titulo.hasClass("abierto");

        // Cierra los demás acordeones
        $(".acordeon__contenido").not($contenido).stop(true, true).slideUp(250);
        $(".acordeon__titulo").not($titulo).removeClass("abierto").attr("aria-expanded", "false");

        // Abre o cierra
        $titulo.toggleClass("abierto").attr("aria-expanded", !estaAbierto);
        $contenido.stop(true, true).slideToggle(250, function () {
        
            if (!estaAbierto && mapa && $contenido.find("#mapa-bar").length > 0) {
                mapa.invalidateSize();
                mapa.setView([40.4258, -3.7003], 16);
            }
        });
    });

    // Si pulsan mapa del sitio en el footer, abre automáticamente dónde encontrarnos
    $('a[href="#mapa"]').on("click", function () {
        var $botonMapa = $("#mapa .acordeon__titulo");
        if (!$botonMapa.hasClass("abierto")) {
            $botonMapa.trigger("click");
        }
    });

    // ================= 5. NEWSLETTER =================
    $("#form-newsletter").on("submit", function (e) {
        e.preventDefault();

        var asunto = $("#asunto").val().trim();
        var correo = $("#correo").val().trim();
        var mensaje = $("#mensaje").val().trim();
        var aceptado = $("#aceptar-codigo").is(":checked");
        var $aviso = $("#newsletter-aviso");

        if (asunto === "" || correo === "" || mensaje === "") {
            $aviso.text("Por favor, completa todos los campos antes de enviar.");
            return;
        }

        if (correo.indexOf("@") === -1 || correo.indexOf(".") === -1) {
            $aviso.text("Introduce una dirección de correo válida.");
            return;
        }

        if (!aceptado) {
            $aviso.text("Debes aceptar el Código de Conducta y Espacio Seguro.");
            return;
        }

        $aviso.text("¡Mensaje enviado! Te responderemos muy pronto desde Amaro Bar.");
        this.reset();
    });

    // ================= 6. ANIMACIÓN AL SCROLL (AOS) =================
    if (typeof AOS !== "undefined") {
        AOS.init({
            duration: 800,
            once: true
        });
    }

});