
'use strict';

let firebaseRemoto = null;

if (location.protocol === 'https:') {

    import('./firebase.js')
        .then(modulo => {
            firebaseRemoto = modulo;
        })
        .catch(error => {
            console.warn(
                'Firebase no disponible. Modo local.',
                error
            );
        });
}

const $ = id => document.getElementById(id);

// ==========================================
// 18 DELEGACIONES DEL FORO
// ==========================================

const lista = [
    ['Australia', 'Mancomunidad de Australia', 'au'],
    ['Bután', 'Reino de Bután', 'bt'],
    ['China', 'República Popular China', 'cn'],
    ['Corea del Sur', 'República de Corea', 'kr'],
    ['Fiji', 'República de Fiyi', 'fj'],
    ['Filipinas', 'República de Filipinas', 'ph'],
    ['India', 'República de la India', 'in'],
    ['Indonesia', 'República de Indonesia', 'id'],
    ['Islas Marshall', 'República de las Islas Marshall', 'mh'],
    ['Japón', 'Japón', 'jp'],
    ['Nueva Zelanda', 'Nueva Zelanda', 'nz'],
    ['Palaos', 'República de Palaos', 'pw'],
    ['Papúa Nueva Guinea', 'Estado Independiente de Papúa Nueva Guinea', 'pg'],
    ['Samoa', 'Estado Independiente de Samoa', 'ws'],
    ['Singapur', 'República de Singapur', 'sg'],
    ['Sri Lanka', 'República Democrática Socialista de Sri Lanka', 'lk'],
    ['Tailandia', 'Reino de Tailandia', 'th'],
    ['Taiwán', 'Taiwán', 'tw']
];

// ==========================================
// CARGOS Y REPRESENTANTES
// ==========================================

const cargos = {
    th: 'Primer Ministro - Manuel Barrios',
    in: 'Ministra de Asuntos Exteriores - Allyson Chavarría',
    nz: 'Ministra de Asuntos Exteriores - Ismari Magallón',
    pw: 'Ministra de Relaciones Exteriores - Wayly González',
    cn: 'Ministra de Asuntos Exteriores - Getsemani Visuete',
    lk: 'Embajadora- Sara Guerra',
    tw: 'Ministro de Relaciones Exteriores - Marvin Rivera',
    kr: 'Ministra de Asuntos Exteriores - Ana Velásquez',
    sg: 'Ministra de Asuntos Exteriores - Keren Guevara',
    au: 'Ministra de Asuntos Exteriores - Yaxaira Romero ',
    ph: 'Secretario de Relaciones Exteriores - Ubaldo Ábrego',
    ws: 'Primera Ministra - Yelenys Madrid',
    bt: 'Jefa de Estado (Reina) - Melanie Hidalgo',
    id: 'Ministra de Relaciones Exteriores - Gabriela Castillo',
    fj: 'Embajador - Jaime Gallardo',
    pg: 'Ministra de Relaciones Exteriores - Karol Visuette',
    jp: 'Primera Ministra - Daniella Batista',
    mh: 'Alta Comisionada de Seguridad - Lineth Moreno'
};

// ==========================================
// ALMACENAMIENTO
// ==========================================

const STORAGE_KEY = 'foro-config-v3';

const DURACION_PREDETERMINADA = 120;

// ==========================================
// CONFIGURACIÓN INICIAL
// ==========================================

const defaults = () => ({
    countries: lista.map(([short, name, code]) => ({
        short,
        name,
        code,
        role: cargos[code] || '',
        flag: 'banderas/' + code + '.png'
    })),

    size: 55,
    wave: 45,
    speed: 40,
    duration: DURACION_PREDETERMINADA
});

// ==========================================
// VALIDACIÓN DE LA DURACIÓN
// ==========================================

function validarDuracion(duracion) {

    return Number.isInteger(duracion) &&
           duracion >= 1 &&
           duracion <= 5999

        ? duracion

        : DURACION_PREDETERMINADA;
}

// ==========================================
// CRONÓMETRO
// ==========================================

const format = n =>
    `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

const remaining = s =>
    Math.max(
        0,
        Math.ceil(
            (s.end ? s.end - Date.now() : s.left) / 1000
        )
    );

function paintTime(el, n) {

    el.textContent = format(n);

    el.classList.toggle(
        'advertencia',
        n > 0 && n <= 30
    );

    el.classList.toggle(
        'agotado',
        n === 0
    );
}

// ==========================================
// PANEL DE ADMINISTRACIÓN
// ==========================================

if (document.body.classList.contains('administracion')) {

    let cfg = defaults();

    try {

        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {

            cfg = {
                ...defaults(),
                ...JSON.parse(saved),
                countries: defaults().countries
            };
        }

    } catch (e) {}

    cfg.duration = validarDuracion(cfg.duration);

    let index = 0;
    let mode = 'welcome';
    let left = cfg.duration * 1000;
    let end = 0;
    let popup = null;
    // AUTENTICACIÓN DEL CONTROL REMOTO

let remotoActivo = false;
    let ultimoEstadoRemoto = '';

if ($('conectarRemoto')) {

    $('conectarRemoto').onclick = async () => {

        if (!firebaseRemoto) {
            $('estadoRemoto').textContent =
                'Firebase no disponible. Verifica tu conexión.';
            return;
        }

        const correo = $('correoRemoto').value.trim();
        const clave = $('claveRemota').value;

        if (!correo || !clave) {
            $('estadoRemoto').textContent =
                'Introduce tu correo y contraseña.';
            return;
        }

        try {

            $('estadoRemoto').textContent =
                'Conectando...';

            await firebaseRemoto.iniciarSesion(
                correo,
                clave
            );

            remotoActivo = true;
            ultimoEstadoRemoto = '';
send();

            $('claveRemota').value = '';

            $('formularioRemoto').hidden = true;
            $('desconectarRemoto').hidden = false;

            $('estadoRemoto').textContent =
                'Control remoto conectado';

            $('estadoRemoto').style.color = '#65d6a5';

        } catch (error) {

            $('estadoRemoto').textContent =
                'No se pudo iniciar sesión. Verifica tus datos.';

            $('estadoRemoto').style.color = '#ff5555';

            console.error(error);
        }
    };

    $('desconectarRemoto').onclick = async () => {

        remotoActivo = false;

        await firebaseRemoto.cerrarSesion();

        $('formularioRemoto').hidden = false;
        $('desconectarRemoto').hidden = true;

        $('estadoRemoto').textContent = 'Modo local';

        $('estadoRemoto').style.color = '';
    };
}
    let pending = null;
    let prorrogaActiva = false;

    const status = t => $('estado').textContent = t;

    // ======================================
    // GUARDAR CONFIGURACIÓN
    // ======================================

    function save() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(cfg)
            );

            status(
                'Configuración guardada. Exporta una copia para trasladarla.'
            );

        } catch (e) {

            status(
                'No se pudo guardar en el navegador. Exporta la configuración.'
            );
        }
    }

    // ======================================
    // ESTADO DE LA APLICACIÓN
    // ======================================

    function state() {

        return {
            mode,
            country: cfg.countries[index],
            size: cfg.size,
            wave: cfg.wave,
            speed: cfg.speed,
            duration: prorrogaActiva ? 30 : cfg.duration,
prorroga: prorrogaActiva,
            left,
            end
        };
    }

    // ======================================
    // COMUNICACIÓN CON LA PROYECCIÓN
    // ======================================

    
function send() {

    const estadoActual = state();

    // COMUNICACIÓN LOCAL

    if (popup && !popup.closed) {

        try {

            popup.postMessage({
                type: 'foro-state',
                state: estadoActual
            }, '*');

        } catch (e) {

            status('Vuelve a abrir la proyección.');
        }
    }

    // COMUNICACIÓN REMOTA CON FIREBASE

    if (remotoActivo && firebaseRemoto) {

        const datos = JSON.stringify(estadoActual);

        if (datos !== ultimoEstadoRemoto) {

            ultimoEstadoRemoto = datos;

            firebaseRemoto.enviarEstado(estadoActual)
                .catch(error => {

                    ultimoEstadoRemoto = '';

                    $('estadoRemoto').textContent =
                        'Error de sincronización';

                    console.error(error);
                });
        }
    }
}


    // ======================================
    // REINICIAR TIEMPO
    // ======================================

    function reset() {

    prorrogaActiva = false;

    left = cfg.duration * 1000;

    end = 0;

    paintTime(
        $('cronometro'),
        cfg.duration
    );
}

    // ======================================
    // CARGAR INFORMACIÓN DEL PAÍS
    // ======================================

    function load() {

        const c = cfg.countries[index];

        $('pais').value = index;

        $('nombreOficial').value = c.name;

        $('cargo').value = c.role;

        $('vistaBandera').src = c.flag;

        $('bandera').value = '';

        pending = null;

        for (const [id, k] of [
            ['tamano', 'size'],
            ['intensidad', 'wave'],
            ['velocidad', 'speed']
        ]) {

            $(id).value = cfg[k];
        }
    }

    // ======================================
    // SELECTOR DE DELEGACIONES
    // ======================================

    function options() {

        $('pais').replaceChildren(
            ...cfg.countries.map(
                (c, i) => new Option(c.short, i)
            )
        );

        load();
    }

    // ======================================
    // SELECCIONAR PAÍS
    // ======================================

    function select(i) {

        index = (i + cfg.countries.length)
            % cfg.countries.length;

        reset();

        mode = 'country';

        load();

        send();
    }

    $('vistaBandera').onerror = () =>
        status('Falta cargar la imagen de esta bandera.');

    options();

    $('pais').onchange = () =>
        select(Number($('pais').value));

    $('anterior').onclick = () =>
        select(index - 1);

    $('siguiente').onclick = () =>
        select(index + 1);

    // ======================================
    // CARGA Y EDICIÓN DE BANDERAS
    // ======================================

    $('bandera').onchange = () => {

        const f = $('bandera').files[0];

        if (!f) return;

        const selected = index;

        const r = new FileReader();

        r.onload = () => {

            if (index !== selected) return;

            const im = new Image();

            im.onload = () => {

                if (index !== selected) return;

                const c = document.createElement('canvas');

                const scale = Math.min(
                    1,
                    1400 / im.width,
                    1000 / im.height
                );

                c.width = Math.max(
                    1,
                    Math.round(im.width * scale)
                );

                c.height = Math.max(
                    1,
                    Math.round(im.height * scale)
                );

                c.getContext('2d').drawImage(
                    im,
                    0,
                    0,
                    c.width,
                    c.height
                );

                pending = c.toDataURL('image/png');

                $('vistaBandera').src = pending;

                status(
                    'Bandera cargada. Pulsa Guardar cambios.'
                );
            };

            im.onerror = () =>
                status('Imagen no válida.');

            im.src = r.result;
        };

        r.readAsDataURL(f);
    };

    // ======================================
    // GUARDAR CAMBIOS DE LA DELEGACIÓN
    // ======================================

    $('guardar').onclick = () => {

        const c = cfg.countries[index];

        c.name = $('nombreOficial').value.trim()
            || c.short;

        c.role = $('cargo').value.trim();

        if (pending) {

            c.flag = pending;
        }

        pending = null;

        save();

        send();
    };

    // ======================================
    // PERSONALIZACIÓN VISUAL
    // ======================================

    for (const [id, k] of [
        ['tamano', 'size'],
        ['intensidad', 'wave'],
        ['velocidad', 'speed']
    ]) {

        $(id).oninput = () => {

            cfg[k] = Number($(id).value);

            send();
        };
    }

    for (const id of [
        'tamano',
        'intensidad',
        'velocidad'
    ]) {

        $(id).onchange = save;
    }

    // ======================================
    // CONFIGURACIÓN DEL TIEMPO PERSONALIZADO
    // ======================================

    function actualizarCamposTiempo() {

        if ($('minutos') && $('segundos')) {

            $('minutos').value =
                Math.floor(cfg.duration / 60);

            $('segundos').value =
                cfg.duration % 60;
        }

        document.querySelectorAll('[data-minutos]')
            .forEach(boton => {

                const activo =
                    Number(boton.dataset.minutos) * 60
                    === cfg.duration;

                boton.classList.toggle(
                    'activo',
                    activo
                );

                boton.setAttribute(
                    'aria-pressed',
                    String(activo)
                );
            });
    }

    function aplicarDuracion(minutos, segundos) {

        if (
            !Number.isInteger(minutos) ||
            !Number.isInteger(segundos) ||
            minutos < 0 ||
            minutos > 99 ||
            segundos < 0 ||
            segundos > 59 ||
            minutos * 60 + segundos === 0
        ) {

            status(
                'Introduce un tiempo válido entre 00:01 y 99:59.'
            );

            return;
        }

        cfg.duration = minutos * 60 + segundos;

        reset();

        actualizarCamposTiempo();

        save();

        send();
    }

    // ======================================
    // BOTÓN APLICAR TIEMPO
    // ======================================

    if ($('aplicarTiempo') &&
        $('minutos') &&
        $('segundos')) {

        $('aplicarTiempo').onclick = () => {

            if (
                $('minutos').value.trim() === '' ||
                $('segundos').value.trim() === ''
            ) {

                status('Completa los minutos y segundos.');

                return;
            }

            aplicarDuracion(
                Number($('minutos').value),
                Number($('segundos').value)
            );
        };

        for (const id of ['minutos', 'segundos']) {

            $(id).addEventListener('keydown', e => {

                if (e.key === 'Enter') {

                    e.preventDefault();

                    $('aplicarTiempo').click();
                }
            });
        }
    }

    // ======================================
    // BOTONES DE TIEMPO RÁPIDO
    // ======================================

    document.querySelectorAll('[data-minutos]')
    .forEach(boton => {

        boton.onclick = () => {

            const total = Math.round(
                Number(boton.dataset.minutos) * 60
            );

            aplicarDuracion(
                Math.floor(total / 60),
                total % 60
            );
        };
    });
    actualizarCamposTiempo();

    reset();

    // ======================================
    // CONTROLES DEL CRONÓMETRO
    // ======================================

    $('iniciar').onclick = () => {

        mode = 'country';

        if (!end && left > 0) {

            end = Date.now() + left;
        }

        send();
    };

    $('pausar').onclick = () => {

        if (end) {

            left = Math.max(
                0,
                end - Date.now()
            );

            end = 0;
        }

        paintTime(
            $('cronometro'),
            remaining(state())
        );

        send();
    };

    $('reiniciar').onclick = () => {

        reset();

        mode = 'country';

        send();
    };

    // PRÓRROGA DE 30 SEGUNDOS

if ($('prorroga')) {

    $('prorroga').onclick = () => {

        if (remaining(state()) > 0) {
            status('La prórroga se concede al finalizar el tiempo reglamentario.');
            return;
        }

        if (prorrogaActiva) {
            status('Esta delegación ya utilizó su prórroga.');
            return;
        }

        prorrogaActiva = true;

        mode = 'country';

        left = 30000;

        end = Date.now() + left;

        paintTime($('cronometro'), 30);

        status('Prórroga de 30 segundos concedida.');

        send();
    };
}

    // ======================================
    // BIENVENIDA Y CLAUSURA
    // ======================================

    $('bienvenida').onclick = () => {

        reset();

        mode = 'welcome';

        send();
    };

    $('clausura').onclick = () => {

        reset();

        mode = 'close';

        send();
    };

    // ======================================
    // ABRIR PANTALLA DE PROYECCIÓN
    // ======================================

    $('abrirProyeccion').onclick = () => {

        popup = window.open(
            'proyeccion.html',
            'foroProyeccion',
            'popup,width=1100,height=650'
        );

        if (!popup) {

            status(
                'Permite las ventanas emergentes.'
            );

        } else {

            popup.focus();

            status(
                'Proyección abierta. Arrastra la ventana al proyector.'
            );
        }
    };

    window.addEventListener('message', e => {

        if (
            e.source === popup &&
            e.data?.type === 'foro-ready'
        ) {

            send();
        }
    });

    // ======================================
    // EXPORTAR CONFIGURACIÓN
    // ======================================

    $('exportar').onclick = () => {

        const url = URL.createObjectURL(
            new Blob(
                [JSON.stringify(cfg, null, 2)],
                {
                    type: 'application/json'
                }
            )
        );

        const a = document.createElement('a');

        a.href = url;

        a.download = 'configuracion-foro.json';

        a.click();

        setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );
    };

    // ======================================
    // IMPORTAR CONFIGURACIÓN
    // ======================================

    $('importar').onchange = async () => {

        try {

            const archivo = $('importar').files[0];

            if (!archivo) return;

            const c = JSON.parse(
                await archivo.text()
            );

            if (
                !Array.isArray(c.countries) ||

                c.countries.length !== 18 ||

                !c.countries.every(x =>

                    typeof x.short === 'string' &&

                    typeof x.name === 'string' &&

                    typeof x.role === 'string' &&

                    typeof x.flag === 'string' &&

                    /^(banderas\/[a-z]{2}\.png$|data:image\/png;base64,)/.test(x.flag)

                ) ||

                !['size', 'wave', 'speed'].every(
                    k => Number.isFinite(c[k])
                )
            ) {

                throw Error();
            }

            cfg = {
                ...defaults(),
                ...c
            };

            cfg.duration = validarDuracion(cfg.duration);

            index = 0;

            reset();

            options();

            actualizarCamposTiempo();

            save();

            send();

        } catch (e) {

            status(
                'Configuración inválida. No se realizaron cambios.'
            );
        }

        $('importar').value = '';
    };

    // ======================================
    // ACTUALIZACIÓN AUTOMÁTICA
    // ======================================

    setInterval(() => {

        if (end && Date.now() >= end) {

            left = 0;

            end = 0;
        }

        paintTime(
            $('cronometro'),
            remaining(state())
        );

        send();

    }, 250);

// ==========================================
// PANTALLA DE PROYECCIÓN
// ==========================================

} else {

    let s = {
        mode: 'welcome',
        country: null,
        size: 55,
        wave: 45,
        speed: 40,
        duration: DURACION_PREDETERMINADA,
        left: DURACION_PREDETERMINADA * 1000,
        end: 0
    };

    let img = null;

    let src = '';

    const canvas = $('banderaAnimada');

    const ctx = canvas.getContext('2d');

    // ======================================
    // APLICAR INFORMACIÓN RECIBIDA
    // ======================================

    function apply() {

        for (const [id, mode] of [
            ['pantallaBienvenida', 'welcome'],
            ['pantallaDelegacion', 'country'],
            ['pantallaClausura', 'close']
        ]) {

            $(id).hidden = s.mode !== mode;
        }

        if (!s.country) return;

        $('paisProyeccion').textContent =
            s.country.name;

        $('cargoProyeccion').textContent =
            s.country.role;

        canvas.style.width = '100%';

        if (src !== s.country.flag) {

            src = s.country.flag;

            img = null;

            const candidate = new Image();

            candidate.onload = () => {

                if (
                    candidate.src ===
                    new URL(src, location.href).href
                ) {

                    img = candidate;
                }
            };

            candidate.src = src;
        }
    }

    // ======================================
    // RECIBIR INFORMACIÓN DEL PANEL
    // ======================================

    window.addEventListener('message', e => {

        if (
            e.source === window.opener &&
            e.data?.type === 'foro-state'
        ) {

            s = e.data.state;

            s.duration = validarDuracion(s.duration);

            apply();

            actualizarCronometroProyeccion();
        }
    });

    if (window.opener) {

        window.opener.postMessage({

            type: 'foro-ready'

        }, '*');
    }

// RECEPCIÓN REMOTA DESDE FIREBASE

if (
    location.protocol === 'https:' &&
    !window.opener
) {

    import('./firebase.js')
        .then(modulo => {

            let cancelarRecepcion = null;

            modulo.observarSesion(usuario => {

                if (cancelarRecepcion) {
                    cancelarRecepcion();
                    cancelarRecepcion = null;
                }

                if (usuario) {

                    cancelarRecepcion =
                        modulo.recibirEstado(estado => {

                            if (!estado || !estado.country) {
                                return;
                            }

                            s = estado;

                            s.duration =
                                validarDuracion(s.duration);

                            apply();

                            actualizarCronometroProyeccion();

                        }, error => {
                            console.error(
                                'Error de recepción:',
                                error
                            );
                        });
                }
            });
        })
        .catch(error => {
            console.error(
                'Error de conexión remota:',
                error
            );
        });
}
    
    // ======================================
    // ACTUALIZACIÓN DEL CRONÓMETRO
    // ======================================

    function actualizarCronometroProyeccion() {

        const n = remaining(s);

        paintTime(
            $('tiempoProyeccion'),
            n
        );

        const duracion = validarDuracion(s.duration);

        const restanteMs = Math.max(
            0,
            s.end ? s.end - Date.now() : s.left
        );

        const porcentaje = Math.min(
            100,
            Math.max(
                0,
                restanteMs / (duracion * 1000) * 100
            )
        );

        $('progresoTiempo').style.width =
            porcentaje + '%';

        $('progresoTiempo').style.background =
            n === 0
                ? '#ff5555'
                : n <= 30
                    ? '#ffca55'
                    : '#65c4d2';

        $('avisoTiempo').textContent =
    n === 0
        ? 'TIEMPO AGOTADO'
        : s.prorroga
            ? 'TIEMPO DE PRÓRROGA'
            : '';
    }

    setInterval(
        actualizarCronometroProyeccion,
        100
    );

    actualizarCronometroProyeccion();

    // ======================================
    // ANIMACIÓN DE LA BANDERA
    // ======================================

    function draw(t) {

        requestAnimationFrame(draw);

        if (s.mode !== 'country') return;

        const w = canvas.width;

        const h = canvas.height;

        ctx.clearRect(
            0,
            0,
            w,
            h
        );

        if (!img) {

            ctx.fillStyle = '#b9d4df';

            ctx.font = '32px Arial';

            ctx.textAlign = 'center';

            ctx.fillText(
                'Bandera pendiente de cargar',
                w / 2,
                h / 2
            );

            return;
        }

        const escala = Math.max(
    0.45,
    Math.min(1.15, Number(s.size) / 55)
);

const ratio = Math.min(
    w * 0.86 / img.width,
    h * 0.74 / img.height
) * escala;

        const fw = img.width * ratio;

        const fh = img.height * ratio;

        const ox = (w - fw) / 2;

        const oy = (h - fh) / 2;

        const a = s.wave / 100;

        const phase =
            t / 1000 * (0.5 + s.speed / 20);

        for (let x = 0; x < fw; x += 2) {

            const p = x / fw;

            const k = p * 0.8 + 0.2;

            const theta = p * 12 - phase;

            const dy =
                Math.sin(theta) *
                h * 0.07 * a * k;

            const stretch =
                1 +
                Math.cos(theta) *
                0.09 * a * k;

            const sh = fh * stretch;

            const y =
                oy + dy + (fh - sh) / 2;

            const dx = ox + x;

            const sw = Math.min(
                2,
                fw - x
            );

            ctx.drawImage(
                img,
                x / fw * img.width,
                0,
                sw / fw * img.width,
                img.height,
                dx,
                y,
                sw + 0.4,
                sh
            );

            const shade =
                Math.cos(theta) * a * 0.32;

            ctx.fillStyle = shade > 0

                ? `rgba(255,255,255,${shade})`

                : `rgba(0,0,0,${-shade})`;

            ctx.fillRect(
                dx,
                y,
                sw + 0.4,
                sh
            );
        }
    }

    requestAnimationFrame(draw);

    // ======================================
    // PANTALLA COMPLETA
    // ======================================

    document.addEventListener('dblclick', () => {

        if (!document.fullscreenElement) {

            document.documentElement
                .requestFullscreen?.()
                .catch(() => {});

        } else {

            document.exitFullscreen?.();
        }
    });
}
