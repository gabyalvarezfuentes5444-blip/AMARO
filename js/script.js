$(document).ready(function () {


    // ================= 0. CONTADOR DE MATCHES =================
    var matchesGuardados = JSON.parse(localStorage.getItem("amaroMatches")) || [];
    $("#contador-matches").text(matchesGuardados.length);


    // ================= 0.5 SUBRAYAR ENLACE ACTIVO DEL MENÚ =================
    var paginaActual = window.location.pathname.split("/").pop() || "index.html";
    $(".menu a").removeClass("menu__enlace--activo");
    $('.menu a[href="' + paginaActual + '"]').addClass("menu__enlace--activo");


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
        $(".menu").toggleClass("abierto");
        $(this).find("i").toggleClass("fa-bars fa-xmark");
    });

    $(window).on("resize", function () {
        if ($(window).width() > 768) {
            $(".menu").removeClass("abierto").removeAttr("style");
            $(".menu-btn i").removeClass("fa-xmark").addClass("fa-bars");
        }
    });

    // ================= 2. CARRUSEL HERO =================
    var slides = $(".slide");
    var botonNext = $("#siguiente");
    var botonPrev = $("#anterior");
    var total = slides.length;
    var actual = 0;

    if (total > 0) {
        slides.hide().eq(0).show();

        function mostrar(indiceSlide) {
            slides.eq(actual).stop(true, true).fadeOut(400);
            actual = indiceSlide;
            slides.eq(actual).stop(true, true).fadeIn(400);
        }

        function siguiente() {
            var n = (actual + 1) % total;
            mostrar(n);
        }

        function anterior() {
            var n = (actual - 1 + total) % total;
            mostrar(n);
        }

        var automatico = null;
        var espera = null;

        function iniciarAutomatico() {
            clearInterval(automatico);
            automatico = setInterval(siguiente, 3500);
        }

        function pausar() {
            clearInterval(automatico);
            clearTimeout(espera);
            espera = setTimeout(iniciarAutomatico, 5000);
        }

        iniciarAutomatico();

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


    // ================= 7. MODIFICAR Y CONFIRMAR CITAS (citas.html) =================
    if ($(".citas").length > 0) {

        // Cargar usuarios desde RandomUser con nuestras fotos
        fetch("https://randomuser.me/api/?results=3&gender=female&nat=es")
            .then(function (respuesta) {
                if (!respuesta.ok) {
                    throw new Error("No se pudieron cargar los perfiles");
                }
                return respuesta.json();
            })
            .then(function (datos) {
                var $tarjetas = $(".cita-card");

                datos.results.forEach(function (persona, indice) {
                    var $card = $tarjetas.eq(indice);
                    if ($card.length === 0) return;

                
                    var usuarioLimpio = (persona.name.first + persona.name.last)
                        .toLowerCase()
                        .normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "")
                        .replace(/\s+/g, "");
                    var arroba = "@" + usuarioLimpio;

                    
                    $card.attr("data-usuario", arroba).data("usuario", arroba);
                    $card.find(".cita-card__foto").attr("alt", "Foto de perfil de " + persona.name.first + " " + persona.name.last);

                    if ($card.hasClass("cita-card--abierta")) {
                        $card.find(".cita-card__texto").text("Concreta una cita con " + arroba + " en Amaro Bar");
                    } else {
                        $card.find(".cita-card__texto").text("Cita confirmada con " + arroba + " en Amaro Bar");
                    }
                });
            })
            .catch(function (error) {
                console.warn("Usando datos de respaldo en citas:", error);
            });

        // Seleccionar filtros de cita
        $(".cita-card__opcion").on("click", function () {
            var $opcion = $(this);
            $opcion
                .addClass("cita-card__opcion--activa")
                .attr("aria-pressed", "true")
                .siblings(".cita-card__opcion")
                .removeClass("cita-card__opcion--activa")
                .attr("aria-pressed", "false");
        });

        // Abrir una cita confirmada para modificarla 
        $(".cita-card__btn-modificar").on("click", function () {
            var $card = $(this).closest(".cita-card");
            var usuario = $card.data("usuario");

            $(".cita-card").not($card).each(function () {
                var $otra = $(this);
                var otroUsuario = $otra.data("usuario");
                $otra.removeClass("cita-card--abierta");
                $otra.find(".cita-card__cuerpo").stop(true, true).slideUp(250);
                $otra.find(".cita-card__acciones-cerrada").fadeIn(200);
                $otra.find(".cita-card__texto").text("Cita confirmada con " + otroUsuario + " en Amaro Bar");
            });

            $card.addClass("cita-card--abierta");
            $card.find(".cita-card__acciones-cerrada").hide();
            $card.find(".cita-card__texto").text("Concreta una cita con " + usuario + " en Amaro Bar");
            $card.find(".cita-card__mensaje").text("");
            $card.find(".cita-card__cuerpo").stop(true, true).slideDown(250);
        });

        // Validar y confirmar cita con jquery
        $(".cita-card__form").on("submit", function (e) {
            e.preventDefault();

            var $form = $(this);
            var $card = $form.closest(".cita-card");
            var usuario = $card.data("usuario");

            var dia = $form.find('[data-campo="dia"] .cita-card__opcion--activa').text();
            var turno = $form.find('[data-campo="turno"] .cita-card__opcion--activa').text();
            var zona = $form.find('[data-campo="zona"] .cita-card__opcion--activa').text();
            var correo = $form.find(".cita-card__input").val().trim();
            var aceptado = $form.find('input[type="checkbox"]').is(":checked");
            var $mensaje = $form.find(".cita-card__mensaje");

            if (!dia || !turno || !zona) {
                $mensaje.text("Selecciona un día, un turno y una zona del local antes de confirmar.");
                return;
            }

            if (correo === "" || correo.indexOf("@") === -1 || correo.indexOf(".") === -1) {
                $mensaje.text("Introduce una dirección de correo válida para recibir tu código de entrada.");
                return;
            }

            if (!aceptado) {
                $mensaje.text("Debes aceptar el Código de Conducta y Espacio Seguro.");
                return;
            }

            $card.find(".cita-card__texto").text("Cita confirmada con " + usuario + " en Amaro Bar");
            $mensaje.text("Cita Confirmada (" + dia + " a las " + turno + " en " + zona + "). Enseña tu código de entrada que te hemos enviado al correo para entrar en puerta y recibir vuestras dos copas de bienvenida.");
        });
    }


});