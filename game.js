
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// VARIABLES PRINCIPALES

let escena, camara, renderizador;
let jugador;
let competidores = [];
let productos = [];
let inventario = [];
let teclas = {};
let tiempo = 300;
let temporizador;
let jugando = false;
let recetaActual;
let animacion;
let colorPersonaje = 0xffffff;
let nivelActual = 1;

const contenedor = document.getElementById("escenario-3d");

// RECETAS DEL VIDEOJUEGO

const recetas = [
    {
        nombre: "Hamburguesa",
        ingredientes: ["Pan", "Carne", "Lechuga", "Tomate", "Queso"]
    },
    {
        nombre: "Ensalada de pollo",
        ingredientes: ["Pollo", "Lechuga", "Tomate", "Zanahoria"]
    },
    {
        nombre: "Pasta boloñesa",
        ingredientes: ["Pasta", "Carne", "Tomate", "Cebolla"]
    },
    {
        nombre: "Pizza",
        ingredientes: ["Masa", "Tomate", "Queso", "Jamón"]
    },
    {
        nombre: "Salmón con verduras",
        ingredientes: ["Salmón", "Papa", "Zanahoria", "Brócoli"]
    }
];

// PRODUCTOS DEL SUPERMERCADO

const alimentos = [
    ["Tomate", 0xe53935],
    ["Lechuga", 0x66bb6a],
    ["Zanahoria", 0xff8800],
    ["Cebolla", 0xe5d5ba],
    ["Papa", 0xc49a6c],
    ["Brócoli", 0x228b22],
    ["Carne", 0xa52a2a],
    ["Pollo", 0xf5cba7],
    ["Salmón", 0xfa8072],
    ["Jamón", 0xff99aa],
    ["Pan", 0xd4a056],
    ["Queso", 0xffdd33],
    ["Pasta", 0xffcc66],
    ["Masa", 0xffe4b5]
];

// INICIAR PARTIDA

window.iniciarJuego = function () {

    document.getElementById("menu-principal").hidden = true;
    document.getElementById("pantalla-juego").hidden = false;

    tiempo = 300;
    inventario = [];
    productos = [];
    competidores = [];
    teclas = {};
    jugando = true;

    recetaActual = recetas[
        Math.floor(Math.random() * recetas.length)
    ];

    document.getElementById("receta").textContent =
        "Plato asignado: " + recetaActual.nombre;

    document.getElementById("nivel").textContent =
        "Nivel " + nivelActual;

    actualizarInventario();
    actualizarTiempo();

    try {
        crearEscenario();
    } catch (error) {
        volverMenu();
        alert("No se pudo iniciar el escenario 3D: " + error.message);
        return;
    }

    alert(
        "Tu plato es: " + recetaActual.nombre +
        "\n\nIngredientes necesarios:\n" +
        recetaActual.ingredientes.join(", ") +
        "\n\nTienes 5 minutos."
    );

    iniciarTemporizador();
    animar();
};

// CREAR ESCENARIO 3D

function crearEscenario() {

    contenedor.innerHTML = "";

    escena = new THREE.Scene();
    escena.background = new THREE.Color(0xb9d9ed);

    camara = new THREE.PerspectiveCamera(
        60,
        contenedor.clientWidth / contenedor.clientHeight,
        0.1,
        1000
    );

    renderizador = new THREE.WebGLRenderer({
        antialias: true
    });

    renderizador.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderizador.setSize(
        contenedor.clientWidth,
        contenedor.clientHeight
    );

    contenedor.appendChild(renderizador.domElement);

    // ILUMINACIÓN

    const luzAmbiente = new THREE.HemisphereLight(
        0xffffff,
        0x888888,
        2
    );

    escena.add(luzAmbiente);

    const luzSolar = new THREE.DirectionalLight(
        0xffffff,
        2
    );

    luzSolar.position.set(10, 20, 10);
    escena.add(luzSolar);

    // SUELO

    const suelo = new THREE.Mesh(
        new THREE.PlaneGeometry(50, 50),
        new THREE.MeshStandardMaterial({
            color: 0xd8d8d8
        })
    );

    suelo.rotation.x = -Math.PI / 2;
    escena.add(suelo);

    const cuadricula = new THREE.GridHelper(
        50, 50, 0x999999, 0xbbbbbb
    );

    cuadricula.position.y = 0.01;
    escena.add(cuadricula);

    // PAREDES

    crearCaja(50, 4, 0.5, 0, 2, -25, 0xf5f5f5);
    crearCaja(0.5, 4, 50, -25, 2, 0, 0xf5f5f5);
    crearCaja(0.5, 4, 50, 25, 2, 0, 0xf5f5f5);

    // JUGADOR

    jugador = crearChef(colorPersonaje);
    jugador.position.set(0, 0, 17);
    escena.add(jugador);

    // COMPETIDORES

    const colores = [
        0xe74c3c,
        0x3498db,
        0x2ecc71
    ];

    for (let i = 0; i < 3; i++) {

        const chef = crearChef(colores[i]);

        chef.position.set(
            -8 + i * 8,
            0,
            20
        );

        chef.userData.destino = new THREE.Vector3(
            Math.random() * 36 - 18,
            0,
            Math.random() * 24 - 12
        );

        competidores.push(chef);
        escena.add(chef);
    }

    crearSupermercado();
    crearCocinas();

    camara.position.set(0, 9, 27);
    camara.lookAt(jugador.position);
}

// CREAR OBJETOS RECTANGULARES

function crearCaja(ancho, alto, profundidad, x, y, z, color) {

    const objeto = new THREE.Mesh(
        new THREE.BoxGeometry(ancho, alto, profundidad),
        new THREE.MeshStandardMaterial({ color })
    );

    objeto.position.set(x, y, z);
    escena.add(objeto);

    return objeto;
}

// CREAR PERSONAJE CHEF

function crearChef(color) {

    const chef = new THREE.Group();

    const cuerpo = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 1, 0.55),
        new THREE.MeshStandardMaterial({ color })
    );

    cuerpo.position.y = 1.1;
    chef.add(cuerpo);

    const cabeza = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 20, 20),
        new THREE.MeshStandardMaterial({
            color: 0xeab98d
        })
    );

    cabeza.position.y = 1.9;
    chef.add(cabeza);

    const gorro = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.32, 0.45, 24),
        new THREE.MeshStandardMaterial({
            color: 0xffffff
        })
    );

    gorro.position.y = 2.3;
    chef.add(gorro);

    // PIERNAS

    for (const lado of [-1, 1]) {

        const pierna = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.65, 0.3),
            new THREE.MeshStandardMaterial({
                color: 0x222222
            })
        );

        pierna.position.set(lado * 0.23, 0.35, 0);
        chef.add(pierna);

        const brazo = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.8, 0.25),
            new THREE.MeshStandardMaterial({ color })
        );

        brazo.position.set(lado * 0.56, 1.1, 0);
        chef.add(brazo);
    }

    return chef;
}

// CARTELES CON TEXTO

function crearCartel(texto, x, y, z) {

    const canvas = document.createElement("canvas");

    canvas.width = 512;
    canvas.height = 128;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#202020";
    ctx.fillRect(0, 0, 512, 128);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(texto, 256, 64);

    const textura = new THREE.CanvasTexture(canvas);

    const cartel = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: textura
        })
    );

    cartel.position.set(x, y, z);
    cartel.scale.set(3.5, 0.875, 1);

    escena.add(cartel);

    return cartel;
}

// CREAR SUPERMERCADO

function crearSupermercado() {

    alimentos.forEach((alimento, i) => {

        const columna = i % 4;
        const fila = Math.floor(i / 4);

        const x = -15 + columna * 10;
        const z = -17 + fila * 7;

        // ESTANTE

        crearCaja(
            4, 0.9, 2.5,
            x, 0.45, z,
            0x8b6f47
        );

        // ALIMENTOS

        for (let j = 0; j < 6; j++) {

            const producto = new THREE.Mesh(
                new THREE.SphereGeometry(0.3, 16, 16),
                new THREE.MeshStandardMaterial({
                    color: alimento[1]
                })
            );

            producto.position.set(
                x - 1.4 + j * 0.55,
                1.2,
                z
            );

            escena.add(producto);
        }

        crearCartel(
            alimento[0],
            x, 2.5, z
        );

        productos.push({
            nombre: alimento[0],
            x: x,
            z: z
        });
    });
}

// CREAR ESTACIONES DE COCINA

function crearCocinas() {

    for (let i = 0; i < 4; i++) {

        const x = -15 + i * 10;

        crearCaja(
            5, 1.1, 3,
            x, 0.55, 12,
            0x666666
        );

        crearCaja(
            5.2, 0.15, 3.2,
            x, 1.18, 12,
            0xeeeeee
        );

        crearCaja(
            1.5, 0.12, 1.5,
            x - 1.3, 1.32, 12,
            0x222222
        );

        crearCaja(
            1.5, 0.12, 1.5,
            x + 1.3, 1.32, 12,
            0xb88b55
        );

        crearCartel(
            i === 0 ? "TU COCINA" : "CHEF " + (i + 1),
            x, 2.8, 12
        );
    }
}

// MOVIMIENTO DEL JUGADOR

function moverJugador(delta) {

    const velocidad = 7 * delta;

    let x = 0;
    let z = 0;

    if (teclas["w"] || teclas["arrowup"]) z -= 1;
    if (teclas["s"] || teclas["arrowdown"]) z += 1;
    if (teclas["a"] || teclas["arrowleft"]) x -= 1;
    if (teclas["d"] || teclas["arrowright"]) x += 1;

    if (x !== 0 || z !== 0) {

        const longitud = Math.hypot(x, z);

        jugador.position.x += x / longitud * velocidad;
        jugador.position.z += z / longitud * velocidad;

        jugador.rotation.y = Math.atan2(x, z);
    }

    jugador.position.x = THREE.MathUtils.clamp(
        jugador.position.x, -23, 23
    );

    jugador.position.z = THREE.MathUtils.clamp(
        jugador.position.z, -23, 23
    );

    // CÁMARA EN TERCERA PERSONA

    const posicionCamara = new THREE.Vector3(
        jugador.position.x,
        jugador.position.y + 8,
        jugador.position.z + 11
    );

    camara.position.lerp(
        posicionCamara,
        1 - Math.exp(-8 * delta)
    );

    camara.lookAt(
        jugador.position.x,
        jugador.position.y + 1,
        jugador.position.z
    );
}

// MOVIMIENTO DE COMPETIDORES

function moverCompetidores(delta) {

    competidores.forEach(chef => {

        const destino = chef.userData.destino;

        const direccion = destino.clone().sub(
            chef.position
        );

        if (direccion.length() < 0.5) {

            chef.userData.destino.set(
                Math.random() * 36 - 18,
                0,
                Math.random() * 30 - 15
            );

        } else {

            direccion.normalize();

            chef.position.addScaledVector(
                direccion,
                2.5 * delta
            );

            chef.rotation.y = Math.atan2(
                direccion.x,
                direccion.z
            );
        }
    });
}

// RECOGER INGREDIENTES

function recogerIngrediente() {

    if (!jugando) return;

    let cercano = null;
    let distanciaMinima = 3.5;

    productos.forEach(producto => {

        const distancia = Math.hypot(
            jugador.position.x - producto.x,
            jugador.position.z - producto.z
        );

        if (distancia < distanciaMinima) {
            cercano = producto;
            distanciaMinima = distancia;
        }
    });

    if (cercano) {

        if (!inventario.includes(cercano.nombre)) {

            inventario.push(cercano.nombre);
            actualizarInventario();
        }

    } else {

        alert("Acércate a un estante para recoger ingredientes.");
    }
}

// INVENTARIO

function actualizarInventario() {

    const lista = document.getElementById("ingredientes");

    lista.innerHTML = "";

    if (inventario.length === 0) {
        lista.textContent = "Tu carrito está vacío";
        return;
    }

    inventario.forEach(nombre => {

        const elemento = document.createElement("div");

        elemento.className = "ingrediente";
        elemento.textContent = nombre;

        lista.appendChild(elemento);
    });
}

// TEMPORIZADOR

function iniciarTemporizador() {

    clearInterval(temporizador);

    temporizador = setInterval(() => {

        if (!jugando) return;

        tiempo--;

        actualizarTiempo();

        if (tiempo <= 0) {
            finalizarPartida();
        }

    }, 1000);
}

function actualizarTiempo() {

    const minutos = Math.floor(tiempo / 60);
    const segundos = tiempo % 60;

    document.getElementById("temporizador").textContent =
        "Tiempo: " +
        String(minutos).padStart(2, "0") +
        ":" +
        String(segundos).padStart(2, "0");
}

// EVALUACIÓN INICIAL

function finalizarPartida() {

    jugando = false;

    clearInterval(temporizador);
    cancelAnimationFrame(animacion);

    const correctos = recetaActual.ingredientes.filter(
        ingrediente => inventario.includes(ingrediente)
    );

    const incorrectos = inventario.filter(
        ingrediente => !recetaActual.ingredientes.includes(ingrediente)
    );

    const puntos = Math.max(
        0,
        Math.round(
            correctos.length /
            recetaActual.ingredientes.length * 100
        ) - incorrectos.length * 5
    );

    alert(
        "¡Tiempo terminado!" +
        "\n\nPlato: " + recetaActual.nombre +
        "\nIngredientes correctos: " + correctos.length +
        "/" + recetaActual.ingredientes.length +
        "\nIngredientes incorrectos: " + incorrectos.length +
        "\nPuntuación: " + puntos + "/100"
    );

    volverMenu();
}

// ANIMACIÓN DEL JUEGO

function animar() {

    let anterior = performance.now();

    function actualizar(ahora) {

        if (!jugando) return;

        const delta = Math.min(
            (ahora - anterior) / 1000,
            0.05
        );

        anterior = ahora;

        moverJugador(delta);
        moverCompetidores(delta);

        renderizador.render(escena, camara);

        animacion = requestAnimationFrame(actualizar);
    }

    animacion = requestAnimationFrame(actualizar);
}

// CONTROLES DEL COMPUTADOR

window.addEventListener("keydown", evento => {

    const tecla = evento.key.toLowerCase();

    if (jugando && tecla.startsWith("arrow")) {
        evento.preventDefault();
    }

    teclas[tecla] = true;

    if (tecla === "e" && !evento.repeat) {
        recogerIngrediente();
    }
});

window.addEventListener("keyup", evento => {

    teclas[evento.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    teclas = {};
});

// CONTROLES DEL CELULAR

const controles = {
    arriba: "w",
    abajo: "s",
    izquierda: "a",
    derecha: "d"
};

Object.entries(controles).forEach(([id, tecla]) => {

    const boton = document.getElementById(id);

    boton.addEventListener("pointerdown", evento => {
        evento.preventDefault();
        boton.setPointerCapture(evento.pointerId);
        teclas[tecla] = true;
    });

    ["pointerup", "pointercancel", "lostpointercapture"]
        .forEach(tipo => {

            boton.addEventListener(tipo, () => {
                teclas[tecla] = false;
            });
        });
});

document.getElementById("interactuar")
    .addEventListener("click", recogerIngrediente);

// BOTONES DEL MENÚ

window.seleccionarPersonaje = function () {

    const opcion = prompt(
        "Selecciona tu uniforme:\n" +
        "1. Blanco\n" +
        "2. Rojo\n" +
        "3. Azul\n" +
        "4. Negro"
    );

    const colores = {
        "1": 0xffffff,
        "2": 0xe74c3c,
        "3": 0x3498db,
        "4": 0x222222
    };

    if (opcion in colores) {
        colorPersonaje = colores[opcion];
        alert("¡Uniforme seleccionado!");
    }
};

window.mostrarNiveles = function () {

    alert(
        "Nivel 1: Chef principiante\n" +
        "Nivel 2: Cocinero amateur (próximamente)\n" +
        "Nivel 3: Chef profesional (próximamente)\n" +
        "Nivel 4: Chef experto (próximamente)\n" +
        "Nivel 5: Gran final (próximamente)"
    );
};

window.mostrarInstrucciones = function () {

    alert(
        "CÓMO JUGAR\n\n" +
        "1. Recibe una receta aleatoria.\n" +
        "2. Busca los ingredientes en el supermercado.\n" +
        "3. Usa WASD o las flechas para caminar.\n" +
        "4. Presiona E para recoger ingredientes.\n" +
        "5. En celular utiliza los botones táctiles.\n" +
        "6. Completa tu carrito antes de que termine el tiempo."
    );
};

window.mostrarConfiguracion = function () {

    alert(
        "Chef Arena - Versión 0.1\n\n" +
        "Plataforma: navegador web\n" +
        "Controles: teclado y pantalla táctil"
    );
};

window.volverMenu = function () {

    jugando = false;

    clearInterval(temporizador);
    cancelAnimationFrame(animacion);

    teclas = {};

    if (escena) {
        const geometrias = new Set();
        const materiales = new Set();

        escena.traverse(objeto => {
            if (objeto.geometry) {
                geometrias.add(objeto.geometry);
            }

            if (objeto.material) {
                const lista = Array.isArray(objeto.material)
                    ? objeto.material
                    : [objeto.material];

                lista.forEach(m => materiales.add(m));
            }
        });

        geometrias.forEach(g => g.dispose());

        materiales.forEach(m => {
            if (m.map) m.map.dispose();
            m.dispose();
        });

        escena.clear();
    }

    if (renderizador) {
        renderizador.dispose();
        renderizador = null;
    }

    contenedor.innerHTML = "";

    document.getElementById("pantalla-juego").hidden = true;
    document.getElementById("menu-principal").hidden = false;
};

// ADAPTAR TAMAÑO DE PANTALLA

window.addEventListener("resize", () => {

    if (!camara || !renderizador || !jugando) return;

    camara.aspect =
        contenedor.clientWidth /
        contenedor.clientHeight;

    camara.updateProjectionMatrix();

    renderizador.setSize(
        contenedor.clientWidth,
        contenedor.clientHeight
    );
});
