
'use strict';

const $ = id => document.getElementById(id);

// 18 delegaciones del foro

const lista = [
    ['Tailandia', 'Reino de Tailandia', 'th'],
    ['India', 'República de la India', 'in'],
    ['Nueva Zelanda', 'Nueva Zelanda', 'nz'],
    ['Palaos', 'República de Palaos', 'pw'],
    ['China', 'República Popular China', 'cn'],
    ['Sri Lanka', 'República Democrática Socialista de Sri Lanka', 'lk'],
    ['Taiwán', 'Taiwán', 'tw'],
    ['Corea del Sur', 'República de Corea', 'kr'],
    ['Singapur', 'República de Singapur', 'sg'],
    ['Australia', 'Australia', 'au'],
    ['Filipinas', 'República de Filipinas', 'ph'],
    ['Samoa', 'Estado Independiente de Samoa', 'ws'],
    ['Bután', 'Reino de Bután', 'bt'],
    ['Indonesia', 'República de Indonesia', 'id'],
    ['Fiyi', 'República de Fiyi', 'fj'],
    ['Papúa Nueva Guinea', 'Estado Independiente de Papúa Nueva Guinea', 'pg'],
    ['Japón', 'Japón', 'jp'],
    ['Islas Marshall', 'República de las Islas Marshall', 'mh']
];

// Configuración inicial

const defaults = () => ({
    countries: lista.map(([short, name, code]) => ({
        short,
        name,
        code,
        role: code === 'pg'
            ? 'Ministra de Relaciones Exteriores'
            : '',
        flag: 'banderas/' + code + '.png'
    })),
    size: 55,
    wave: 45,
    speed: 40
});

// Cronómetro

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

    el.classList.toggle('agotado', n === 0);
}

// PANEL DE ADMINISTRACIÓN

if (document.body.classList.contains('administracion')) {

    let cfg = defaults();

    try {
        const saved = localStorage.getItem('foro-config-v1');
        if (saved) cfg = JSON.parse(saved);
    } catch (e) {}

    let index = 0;
    let mode = 'welcome';
    let left = 120000;
    let end = 0;
    let popup = null;
    let pending = null;

    const status = t => $('estado').textContent = t;

    function save() {
        try {
            localStorage.setItem(
                'foro-config-v1',
                JSON.stringify(cfg)
            );

            status('Configuración guardada. Exporta una copia para trasladarla.');

        } catch (e) {
            status('No se pudo guardar en el navegador. Exporta la configuración.');
        }
    }

    function state() {
        return {
            mode,
            country: cfg.countries[index],
            size: cfg.size,
            wave: cfg.wave,
            speed: cfg.speed,
            left,
            end
        };
    }

    function send() {
        if (popup && !popup.closed) {
            try {
                popup.postMessage({
                    type: 'foro-state',
                    state: state()
                }, '*');
            } catch (e) {
                status('Vuelve a abrir la proyección.');
            }
        }
    }

    function reset() {
        left = 120000;
        end = 0;
    }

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

    function options() {
        $('pais').replaceChildren(
            ...cfg.countries.map(
                (c, i) => new Option(c.short, i)
            )
        );

        load();
    }

    function select(i) {
        index = (i + cfg.countries.length)
            % cfg.countries.length;

        reset();
        mode = 'country';
        load();
        send();
    }

    options();

    $('pais').onchange = () =>
        select(Number($('pais').value));

    $('anterior').onclick = () =>
        select(index - 1);

    $('siguiente').onclick = () =>
        select(index + 1);

    // Carga y edición de banderas

    $('vistaBandera').onerror = () =>
        status('Falta cargar la imagen de esta bandera.');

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
                    im, 0, 0, c.width, c.height
                );

                pending = c.toDataURL('image/png');

                $('vistaBandera').src = pending;

                status('Bandera cargada. Pulsa Guardar cambios.');
            };

            im.onerror = () =>
                status('Imagen no válida.');

            im.src = r.result;
        };

        r.readAsDataURL(f);
    };

    $('guardar').onclick = () => {

        const c = cfg.countries[index];

        c.name = $('nombreOficial').value.trim()
            || c.short;

        c.role = $('cargo').value.trim();

        if (pending) c.flag = pending;

        pending = null;

        save();
        send();
    };

    // Personalización visual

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

    // Controles del cronómetro

    $('iniciar').onclick = () => {

        mode = 'country';

        if (!end && left > 0) {
            end = Date.now() + left;
        }

        send();
    };

    $('pausar').onclick = () => {

        if (end) {
            left = Math.max(0, end - Date.now());
            end = 0;
        }

        send();
    };

    $('reiniciar').onclick = () => {
        reset();
        mode = 'country';
        send();
    };

    // Bienvenida y clausura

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

    // Abrir ventana de proyección

    $('abrirProyeccion').onclick = () => {

        popup = window.open(
            'proyeccion.html',
            'foroProyeccion',
            'popup,width=1100,height=650'
        );

        if (!popup) {
            status('Permite las ventanas emergentes.');
        } else {
            popup.focus();
            status('Proyección abierta. Arrastra la ventana al proyector.');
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

    // Exportar configuración

    $('exportar').onclick = () => {

        const url = URL.createObjectURL(
            new Blob(
                [JSON.stringify(cfg, null, 2)],
                { type: 'application/json' }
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

    // Importar configuración

    $('importar').onchange = async () => {

        try {

            const c = JSON.parse(
                await $('importar').files[0].text()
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

            cfg = c;
            index = 0;

            reset();
            options();
            save();
            send();

        } catch (e) {
            status('Configuración inválida. No se realizaron cambios.');
        }

        $('importar').value = '';
    };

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

// PANTALLA DE PROYECCIÓN

} else {

    let s = {
        mode: 'welcome',
        country: null,
        size: 55,
        wave: 45,
        speed: 40,
        left: 120000,
        end: 0
    };

    let img = null;
    let src = '';

    const canvas = $('banderaAnimada');
    const ctx = canvas.getContext('2d');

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

        canvas.style.width = s.size + 'vw';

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

    window.addEventListener('message', e => {

        if (
            e.source === window.opener &&
            e.data?.type === 'foro-state'
        ) {
            s = e.data.state;
            apply();
        }
    });

    if (window.opener) {

        window.opener.postMessage({
            type: 'foro-ready'
        }, '*');
    }

    // Actualización del cronómetro

    setInterval(() => {

        const n = remaining(s);

        paintTime($('tiempoProyeccion'), n);

        $('progresoTiempo').style.width =
            (n / 120 * 100) + '%';

        $('progresoTiempo').style.background =
            n === 0
                ? '#ff5555'
                : n <= 30
                    ? '#ffca55'
                    : '#65c4d2';

        $('avisoTiempo').textContent =
            n === 0 ? 'TIEMPO AGOTADO' : '';

    }, 100);

    // Animación de la bandera

    function draw(t) {

        requestAnimationFrame(draw);

        if (s.mode !== 'country') return;

        const w = canvas.width;
        const h = canvas.height;

        ctx.clearRect(0, 0, w, h);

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

        const ratio = Math.min(
            w * 0.92 / img.width,
            h * 0.83 / img.height
        );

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
                Math.sin(theta) * h * 0.07 * a * k;

            const stretch =
                1 + Math.cos(theta) * 0.09 * a * k;

            const sh = fh * stretch;

            const y = oy + dy + (fh - sh) / 2;
            const dx = ox + x;
            const sw = Math.min(2, fw - x);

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
                dx, y, sw + 0.4, sh
            );
        }
    }

    requestAnimationFrame(draw);

    // Pantalla completa mediante doble clic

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
