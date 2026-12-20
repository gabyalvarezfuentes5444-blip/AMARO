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

        $(".acordeon__contenido").not($contenido).stop(true, true).slideUp(250);
        $(".acordeon__titulo").not($titulo).removeClass("abierto").attr("aria-expanded", "false");

        $titulo.toggleClass("abierto").attr("aria-expanded", !estaAbierto);
        $contenido.stop(true, true).slideToggle(250, function () {
            if (!estaAbierto && mapa && $contenido.find("#mapa-bar").length > 0) {
                mapa.invalidateSize();
                mapa.setView([40.4258, -3.7003], 16);
            }
        });
    });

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
    if ($("#lista-citas").length > 0) {
        var $contenedorCitas = $("#lista-citas");
        var listaCitas = JSON.parse(localStorage.getItem("amaroMatches")) || [];

        if (listaCitas.length === 0) {
            $contenedorCitas.append(
                '<div class="matches__vacio">' +
                    '<p>Todavía no tienes matches para concretar una cita.</p>' +
                    '<p><a href="index.html">Pedir un cóctel y buscar matches</a></p>' +
                '</div>'
            );
        } else {
            listaCitas.forEach(function (persona, i) {
                var tieneCita = !!persona.cita;
                var abierta = i === 0 && !tieneCita;
                var claseAbierta = abierta ? " cita-card--abierta" : "";
                var textoCabecera = tieneCita
                    ? "Cita confirmada con " + persona.usuario + " en Amaro Bar"
                    : "Concreta una cita con " + persona.usuario + " en Amaro Bar";

                var dias = ["18/12", "19/12", "20/12"];
                var turnos = ["19:30", "21:00", "22:30"];
                var zonas = ["Barra", "Salón lounge", "Terraza exterior"];

                function crearBotones(opciones, valorGuardado) {
                    return opciones.map(function (op) {
                        var activo = valorGuardado === op;
                        return '<button type="button" class="cita-card__opcion' +
                            (activo ? " cita-card__opcion--activa" : "") +
                            '" aria-pressed="' + activo + '">' + op + "</button>";
                    }).join("");
                }

                var tarjetaHTML =
                    '<article class="cita-card' + claseAbierta + '" data-indice="' + i + '" data-usuario="' + persona.usuario + '">' +
                        '<div class="cita-card__cabecera">' +
                            '<img src="' + persona.foto + '" alt="Foto de perfil de ' + persona.nombre + '" class="cita-card__foto">' +
                            '<h2 class="cita-card__texto">' + textoCabecera + "</h2>" +
                        "</div>" +

                        '<div class="cita-card__acciones-cerrada">' +
                            '<button type="button" class="cita-card__boton cita-card__btn-modificar">' +
                                (tieneCita ? "Modificar cita" : "Concretar cita") +
                            "</button>" +
                        "</div>" +

                        '<div class="cita-card__cuerpo">' +
                            '<form class="cita-card__form" novalidate>' +
                                '<div class="cita-card__grupo" data-campo="dia">' +
                                    '<p class="cita-card__etiqueta">Día</p>' +
                                    crearBotones(dias, tieneCita ? persona.cita.dia : "") +
                                "</div>" +

                                '<div class="cita-card__grupo" data-campo="turno">' +
                                    '<p class="cita-card__etiqueta">Turno</p>' +
                                    crearBotones(turnos, tieneCita ? persona.cita.turno : "") +
                                "</div>" +

                                '<div class="cita-card__grupo" data-campo="zona">' +
                                    '<p class="cita-card__etiqueta">Zona del local</p>' +
                                    crearBotones(zonas, tieneCita ? persona.cita.zona : "") +
                                "</div>" +

                                '<div class="cita-card__grupo cita-card__grupo--correo">' +
                                    '<label for="correo-' + i + '" class="cita-card__etiqueta">Correo</label>' +
                                    '<input type="email" id="correo-' + i + '" name="correo" class="cita-card__input" placeholder="tu@correo.com" value="' + (tieneCita ? persona.cita.correo : "") + '" required>' +
                                "</div>" +

                                '<button type="submit" class="cita-card__boton">Confirmar cita</button>' +

                                '<div class="cita-card__check">' +
                                    '<input type="checkbox" id="codigo-' + i + '" name="aceptar-codigo"' + (tieneCita ? " checked" : "") + ' required>' +
                                    '<label for="codigo-' + i + '">Acepto el Código de Conducta y Espacio Seguro</label>' +
                                "</div>" +

                                '<p class="cita-card__mensaje" aria-live="polite"></p>' +
                            "</form>" +
                        "</div>" +
                    "</article>";

                $contenedorCitas.append(tarjetaHTML);
            });

            $contenedorCitas.on("click", ".cita-card__opcion", function () {
                var $opcion = $(this);
                $opcion
                    .addClass("cita-card__opcion--activa")
                    .attr("aria-pressed", "true")
                    .siblings(".cita-card__opcion")
                    .removeClass("cita-card__opcion--activa")
                    .attr("aria-pressed", "false");
            });

            $contenedorCitas.on("click", ".cita-card__btn-modificar", function () {
                var $card = $(this).closest(".cita-card");
                var usuario = $card.data("usuario");

                $(".cita-card").not($card).each(function () {
                    var $otra = $(this);
                    var idxOtra = $otra.data("indice");
                    var otroUsuario = $otra.data("usuario");
                    var yaConfirmada = !!listaCitas[idxOtra].cita;

                    $otra.removeClass("cita-card--abierta");
                    $otra.find(".cita-card__cuerpo").stop(true, true).slideUp(250);
                    $otra.find(".cita-card__acciones-cerrada").fadeIn(200);
                    $otra.find(".cita-card__btn-modificar").text(yaConfirmada ? "Modificar cita" : "Concretar cita");
                    $otra.find(".cita-card__texto").text(
                        (yaConfirmada ? "Cita confirmada con " : "Concreta una cita con ") + otroUsuario + " en Amaro Bar"
                    );
                });

                $card.addClass("cita-card--abierta");
                $card.find(".cita-card__acciones-cerrada").hide();
                $card.find(".cita-card__texto").text("Concreta una cita con " + usuario + " en Amaro Bar");
                $card.find(".cita-card__mensaje").text("");
                $card.find(".cita-card__cuerpo").stop(true, true).slideDown(250);
            });

            $contenedorCitas.on("submit", ".cita-card__form", function (e) {
                e.preventDefault();

                var $form = $(this);
                var $card = $form.closest(".cita-card");
                var indice = $card.data("indice");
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

                listaCitas[indice].cita = {
                    dia: dia,
                    turno: turno,
                    zona: zona,
                    correo: correo
                };
                localStorage.setItem("amaroMatches", JSON.stringify(listaCitas));

                $card.find(".cita-card__texto").text("Cita confirmada con " + usuario + " en Amaro Bar");
                $mensaje.text("Cita Confirmada (" + dia + " a las " + turno + " en " + zona + "). Enseña tu código de entrada que te hemos enviado al correo para entrar en puerta y recibir vuestras dos copas de bienvenida.");
            });
        }
    }


    // ================= 8. MATCHES (matches.html) =================
    if ($("#carrusel-matches").length > 0) {
        var listaMatches = JSON.parse(localStorage.getItem("amaroMatches")) || [];
        var actualMatch = 0;
        var animandoMatch = false;
        var $tarjetaMatch = $("#tarjeta-match");

        if (listaMatches.length === 0) {
            $("#matches-vacio").show();
        } else {
            $("#carrusel-matches").show();

            if (listaMatches.length === 1) {
                $("#match-anterior, #match-siguiente").hide();
            }

            function mostrarMatch() {
                var m = listaMatches[actualMatch];
                $("#match-foto").attr("src", m.foto).attr("alt", m.nombre);
                $("#match-lugar").text("España, " + m.ciudad + ".");
                $("#match-nombre").text(m.nombre);
                $("#match-edad").text(m.edad);
                $("#match-usuario").text(m.usuario);
                $("#match-coctel").text(m.coctel);
            }

            function cambiarMatchConAnimacion(direccion) {
                if (listaMatches.length <= 1 || animandoMatch) return;
                animandoMatch = true;

                var claseSalida = direccion === "siguiente" ? "tarjeta--izq" : "tarjeta--der";
                var claseEntrada = direccion === "siguiente" ? "tarjeta--der" : "tarjeta--izq";

                $tarjetaMatch.addClass(claseSalida);

                setTimeout(function () {
                    if (direccion === "siguiente") {
                        actualMatch = (actualMatch + 1) % listaMatches.length;
                    } else {
                        actualMatch = (actualMatch - 1 + listaMatches.length) % listaMatches.length;
                    }
                    mostrarMatch();

                    $tarjetaMatch
                        .addClass("tarjeta--sin-transicion")
                        .removeClass(claseSalida)
                        .addClass(claseEntrada);

                    void $tarjetaMatch[0].offsetWidth;

                    $tarjetaMatch.removeClass("tarjeta--sin-transicion " + claseEntrada);

                    setTimeout(function () {
                        animandoMatch = false;
                    }, 320);
                }, 260);
            }

            mostrarMatch();

            $("#match-siguiente").on("click", function () {
                cambiarMatchConAnimacion("siguiente");
            });

            $("#match-anterior").on("click", function () {
                cambiarMatchConAnimacion("anterior");
            });
        }
    }

});