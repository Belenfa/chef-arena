
import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ==========================================
// CHEF ARENA 0.3
// ==========================================

const $ = id => document.getElementById(id);

function leer(clave, defecto) {
    try {
        return JSON.parse(localStorage.getItem(clave)) ?? defecto;
    } catch {
        return defecto;
    }
}

function guardar(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));
}

const perfil = leer("chefPerfil03", {
    nombre: "Mi chef",
    genero: "masculino",
    piel: "#f1c7a5",
    cabello: "#201810",
    uniforme: "#ffffff",
    gorro: "clasico"
});

let monedas = leer("chefMonedas03", 500);
let desbloqueado = leer("chefNivel03", 1);
let compras = leer("chefCompras03", ["#ffffff"]);

const config = leer("chefConfig03", {
    calidad: "media",
    volumen: 70
});

const pagina = document.body.dataset.page;

const uniformes = [
    {nombre:"Blanco clásico", color:"#ffffff", precio:0},
    {nombre:"Negro elegante", color:"#222222", precio:150},
    {nombre:"Rojo profesional", color:"#a62e35", precio:250},
    {nombre:"Azul profesional", color:"#254b83", precio:350}
];

// ==========================================
// RECETAS
// ==========================================

const recetas = [
    {
        nombre: "Hamburguesa",
        ingredientes: ["Pan","Carne","Lechuga","Tomate","Queso"],
        pasos: [
            "Cortar la lechuga y el tomate.",
            "Cocinar la carne en la sartén.",
            "Tostar el pan.",
            "Preparar el queso y emplatar."
        ]
    },
    {
        nombre: "Ensalada de pollo",
        ingredientes: ["Pollo","Lechuga","Tomate","Zanahoria"],
        pasos: [
            "Cortar las verduras.",
            "Cocinar el pollo.",
            "Mezclar y emplatar."
        ]
    },
    {
        nombre: "Pollo con papas",
        ingredientes: ["Pollo","Papa","Zanahoria"],
        pasos: [
            "Preparar las verduras.",
            "Freír las papas.",
            "Cocinar el pollo y emplatar."
        ]
    },
    {
        nombre: "Pasta boloñesa",
        ingredientes: ["Pasta","Carne","Tomate","Cebolla"],
        pasos: [
            "Cortar el tomate y la cebolla.",
            "Hervir la pasta.",
            "Cocinar la carne.",
            "Mezclar y emplatar."
        ]
    },
    {
        nombre: "Salmón con arroz",
        ingredientes: ["Salmón","Arroz","Brócoli"],
        pasos: [
            "Preparar el brócoli.",
            "Hervir el arroz.",
            "Hornear el salmón.",
            "Emplatar."
        ]
    },
    {
        nombre: "Pizza de jamón",
        ingredientes: ["Masa","Tomate","Queso","Jamón"],
        pasos: [
            "Estirar la masa.",
            "Cortar el tomate y el jamón.",
            "Preparar el queso.",
            "Armar la pizza.",
            "Llevar la pizza al horno y retirarla a tiempo."
        ]
    }
];

// ==========================================
// INGREDIENTES Y TIEMPOS
// ==========================================

const alimentos = {
    "Tomate":    {icono:"🍅", color:0xc52c20, sector:"verduras"},
    "Lechuga":   {icono:"🥬", color:0x529c36, sector:"verduras"},
    "Zanahoria": {icono:"🥕", color:0xe77b19, sector:"verduras"},
    "Papa":      {icono:"🥔", color:0xb79758, sector:"verduras"},
    "Cebolla":   {icono:"🧅", color:0xc6a176, sector:"verduras"},
    "Brócoli":   {icono:"🥦", color:0x287331, sector:"verduras"},
    "Carne":     {icono:"🥩", color:0xa73332, sector:"carnes"},
    "Pollo":     {icono:"🍗", color:0xe3b5a0, sector:"carnes"},
    "Jamón":     {icono:"🥓", color:0xc87680, sector:"carnes"},
    "Salmón":    {icono:"🐟", color:0xef9477, sector:"pescados"},
    "Queso":     {icono:"🧀", color:0xe6be46, sector:"lacteos"},
    "Pasta":     {icono:"🍝", color:0xe5ca77, sector:"despensa"},
    "Arroz":     {icono:"🍚", color:0xe9e5d9, sector:"despensa"},
    "Pan":       {icono:"🍞", color:0xc78b42, sector:"panaderia"},
    "Masa":      {icono:"🫓", color:0xe7d3a6, sector:"panaderia"}
};

const tiempos = {
    "Carne":  {coccion:25, margen:10, quemado:45, lugar:"cocina"},
    "Pollo":  {coccion:35, margen:10, quemado:55, lugar:"cocina"},
    "Papa":   {coccion:20, margen:10, quemado:40, lugar:"cocina"},
    "Pasta":  {coccion:30, margen:15, quemado:60, lugar:"cocina"},
    "Arroz":  {coccion:35, margen:15, quemado:65, lugar:"cocina"},
    "Pan":    {coccion:10, margen:8, quemado:25, lugar:"cocina"},
    "Salmón": {coccion:30, margen:10, quemado:50, lugar:"horno"},
    "Pizza":  {coccion:45, margen:15, quemado:75, lugar:"horno"}
};

const niveles = [
    {nombre:"Chef principiante", participantes:4},
    {nombre:"Chef aprendiz", participantes:6},
    {nombre:"Chef profesional", participantes:8},
    {nombre:"Chef experto", participantes:10},
    {nombre:"Semifinal", participantes:12},
    {nombre:"Gran final", participantes:16}
];

let nivelActual = Number(
    new URLSearchParams(location.search).get("nivel")
) || 1;

nivelActual = Math.max(
    1, Math.min(nivelActual, desbloqueado, niveles.length)
);

let recetaActual;
let fase = "compras";
let tiempo = 60;
let inventario = {};
let cocciones = {};
let jugando = false;
let pizzaArmada = false;
let pizzaEstado = "";
let finFase = 0;

let escena, camara, renderizador, jugador;
let vistaChef, escenaChef, camaraChef, renderChef;

let productos = [];
let estaciones = [];
let competidores = [];
let obstaculos = [];

let teclas = {};
let animacion;
let reloj;
let intervalo;
let aviso;
let accionHasta = 0;
let accionIngrediente = "";
let accionLugar = null;

// ==========================================
// SONIDO
// ==========================================

let audio;

function sonido(frecuencia = 600) {
    if (config.volumen <= 0) return;

    try {
        audio ??= new (
            window.AudioContext || window.webkitAudioContext
        )();

        if (audio.state !== "running") return;

        const oscilador = audio.createOscillator();
        const volumen = audio.createGain();

        oscilador.frequency.value = frecuencia;
        volumen.gain.value = config.volumen / 1000;

        oscilador.connect(volumen);
        volumen.connect(audio.destination);

        oscilador.start();
        volumen.gain.exponentialRampToValueAtTime(
            0.001, audio.currentTime + 0.15
        );
        oscilador.stop(audio.currentTime + 0.16);
    } catch {}
}

document.addEventListener("pointerdown", () => {
    try {
        audio ??= new (
            window.AudioContext || window.webkitAudioContext
        )();
        audio.resume();
    } catch {}
}, {once:true});

// ==========================================
// OBJETOS TRIDIMENSIONALES
// ==========================================

function material(color, metal = 0, rugosidad = 0.65) {
    return new THREE.MeshStandardMaterial({
        color,
        metalness: metal,
        roughness: rugosidad
    });
}

function objeto(geometria, color, x, y, z, padre, metal = 0) {
    const malla = new THREE.Mesh(
        geometria,
        material(color, metal)
    );

    malla.position.set(x,y,z);
    malla.castShadow = true;
    malla.receiveShadow = true;

    padre.add(malla);
    return malla;
}

function caja(padre,w,h,d,x,y,z,color,metal = 0) {
    return objeto(
        new THREE.BoxGeometry(w,h,d),
        color,x,y,z,padre,metal
    );
}

function esfera(padre,r,x,y,z,color,sx=1,sy=1,sz=1) {
    const m = objeto(
        new THREE.SphereGeometry(r,24,16),
        color,x,y,z,padre
    );

    m.scale.set(sx,sy,sz);
    return m;
}

function cilindro(padre,r1,r2,h,x,y,z,color) {
    return objeto(
        new THREE.CylinderGeometry(r1,r2,h,24),
        color,x,y,z,padre
    );
}

function capsula(padre,r,l,x,y,z,color) {
    return objeto(
        new THREE.CapsuleGeometry(r,l,6,12),
        color,x,y,z,padre
    );
}

function cartel(texto,x,y,z,padre,ancho=4) {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 160;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#17191d";
    ctx.fillRect(0,0,768,160);

    ctx.strokeStyle = "#d9ac58";
    ctx.lineWidth = 7;
    ctx.strokeRect(5,5,758,150);

    ctx.fillStyle = "#fff0cc";
    ctx.font = "bold 47px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(texto,384,80,720);

    const textura = new THREE.CanvasTexture(canvas);
    textura.colorSpace = THREE.SRGBColorSpace;

    const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({map:textura})
    );

    sprite.position.set(x,y,z);
    sprite.scale.set(ancho,ancho*0.22,1);

    padre.add(sprite);
    return sprite;
}

// ==========================================
// PERSONAJES
// ==========================================

function crearChef(datos) {
    const chef = new THREE.Group();

    const piel = datos.piel;
    const uniforme = datos.uniforme;
    const cabello = datos.cabello;
    const femenino = datos.genero === "femenino";

    const ancho = femenino ? 0.87 : 1;

    // Torso y cintura

    esfera(
        chef,0.47,0,1.43,0,
        uniforme,ancho,1.12,0.62
    );

    esfera(
        chef,0.36,0,1.05,0,
        uniforme,ancho,0.68,0.65
    );

    // Cuello

    cilindro(chef,0.12,0.14,0.22,
        0,1.92,0,piel);

    // Cabeza

    esfera(chef,0.28,0,2.19,0,
        piel,0.86,1.12,0.9);

    // Orejas

    esfera(chef,0.07,-0.24,2.18,0,piel);
    esfera(chef,0.07,0.24,2.18,0,piel);

    // Cabello

    esfera(chef,0.28,0,2.35,-0.035,
        cabello,0.88,0.53,0.91);

    if (femenino) {
        esfera(chef,0.17,0,2.22,-0.24,cabello);
    }

    // Ojos

    for (const lado of [-1,1]) {
        esfera(chef,0.041,lado*0.095,2.23,0.222,
            0xffffff,1,0.7,0.4);

        esfera(chef,0.022,lado*0.095,2.23,0.24,
            0x332a22);
    }

    // Nariz y boca

    esfera(chef,0.065,0,2.16,0.245,
        piel,0.62,0.9,0.85);

    esfera(chef,0.045,0,2.055,0.225,
        0x995c51,1.3,0.23,0.4);

    // Gorro

    if (datos.gorro !== "ninguno") {

        cilindro(chef,0.26,0.26,0.13,
            0,2.44,0,0xffffff);

        if (datos.gorro === "clasico") {

            cilindro(chef,0.30,0.24,0.28,
                0,2.62,0,0xffffff);

            for (let i=0;i<8;i++) {
                const a = i*Math.PI/4;

                esfera(chef,0.13,
                    Math.cos(a)*0.17,
                    2.75,
                    Math.sin(a)*0.17,
                    0xffffff
                );
            }

            esfera(chef,0.22,0,2.76,0,
                0xffffff,1,0.5,1);

        } else {

            esfera(chef,0.27,0,2.48,0,
                0xffffff,1,0.48,1);
        }
    }

    // Botones de la chaqueta

    for (let i=0;i<4;i++) {
        for (const lado of [-1,1]) {
            esfera(chef,0.025,lado*0.12,
                1.3+i*0.13,0.285,0x333333);
        }
    }

    // Delantal

    caja(chef,0.66,0.52,0.045,
        0,0.95,0.24,0x33363a);

    // Brazos y piernas articulados

    const brazos = [];
    const piernas = [];

    for (const lado of [-1,1]) {

        const brazo = new THREE.Group();

        brazo.position.set(lado*0.43*ancho,1.73,0);

        capsula(brazo,0.115,0.35,
            0,-0.22,0,uniforme);

        capsula(brazo,0.09,0.24,
            0,-0.53,0,piel);

        esfera(brazo,0.10,0,-0.72,0,piel);

        chef.add(brazo);
        brazos.push(brazo);

        const pierna = new THREE.Group();

        pierna.position.set(lado*0.19,0.96,0);

        capsula(pierna,0.15,0.30,
            0,-0.24,0,0x292b30);

        capsula(pierna,0.12,0.28,
            0,-0.64,0,0x292b30);

        esfera(pierna,0.16,0,-0.88,0.09,
            0x141414,0.85,0.55,1.45);

        chef.add(pierna);
        piernas.push(pierna);
    }

    chef.userData.brazos = brazos;
    chef.userData.piernas = piernas;

    return chef;
}

function animarChef(chef, caminando, t, cocinando=false) {
    const {brazos,piernas} = chef.userData;

    piernas.forEach((p,i) => {
        p.rotation.x = caminando
            ? Math.sin(t*10+i*Math.PI)*0.42
            : 0;
    });

    brazos.forEach((b,i) => {

        if (cocinando) {

            b.rotation.x =
                -1.05 + Math.sin(t*9+i)*0.22;

            b.rotation.z = i===0 ? 0.12 : -0.12;

        } else {

            b.rotation.x = caminando
                ? Math.sin(t*10+i*Math.PI)*-0.35
                : 0;

            b.rotation.z = i===0 ? -0.06 : 0.06;
        }
    });
}

// ==========================================
// ILUMINACIÓN Y ESCENARIOS
// ==========================================

function luces(esc) {

    esc.add(new THREE.HemisphereLight(
        0xfff3dc,0x555967,2
    ));

    const luz = new THREE.DirectionalLight(
        0xffe6c4,3
    );

    luz.position.set(-10,24,12);
    luz.castShadow = config.calidad !== "baja";

    luz.shadow.mapSize.set(2048,2048);
    luz.shadow.camera.left = -30;
    luz.shadow.camera.right = 30;
    luz.shadow.camera.top = 30;
    luz.shadow.camera.bottom = -30;
    luz.shadow.bias = -0.0004;

    esc.add(luz);
}

function crearRender(contenedor) {

    const r = new THREE.WebGLRenderer({
        antialias: config.calidad !== "baja"
    });

    r.setPixelRatio(Math.min(
        devicePixelRatio,
        config.calidad === "alta" ? 2 : 1.5
    ));

    r.setSize(
        contenedor.clientWidth,
        contenedor.clientHeight
    );

    r.shadowMap.enabled = config.calidad !== "baja";
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;

    contenedor.replaceChildren(r.domElement);

    return r;
}

function crearSala() {

    escena.background = new THREE.Color(0x252b34);

    luces(escena);

    // Piso de baldosas

    for (let x=-24;x<24;x+=4) {
        for (let z=-24;z<24;z+=4) {

            caja(escena,3.97,0.12,3.97,
                x+2,-0.07,z+2,
                ((x+z)/4)%2===0
                    ? 0x9b9892
                    : 0x8b8984
            );
        }
    }

    // Muros

    caja(escena,48,6,0.4,
        0,3,-24,0x292d33);

    caja(escena,0.4,6,48,
        -24,3,0,0x343941);

    caja(escena,0.4,6,48,
        24,3,0,0x343941);

    // Paneles decorativos

    for (let i=-20;i<=20;i+=8) {

        caja(escena,5,3,0.18,
            i,3.2,-23.7,0x765a37);

        caja(escena,5,0.12,0.3,
            i,5,-23.5,0xe4c58b);
    }

    cartel(
        fase==="compras"
            ? "CHEF ARENA | MERCADO"
            : "CHEF ARENA | COCINA",
        0,5.5,-23,escena,13
    );
}

function registrarObstaculo(x,z,w,d) {
    obstaculos.push({x,z,w,d});
}

function puedeMover(x,z) {

    if (Math.abs(x)>22.5 || Math.abs(z)>22.5) {
        return false;
    }

    return !obstaculos.some(o =>
        Math.abs(x-o.x)<o.w/2+0.42 &&
        Math.abs(z-o.z)<o.d/2+0.42
    );
}

// ==========================================
// MODELOS DE ALIMENTOS
// ==========================================

function crearAlimento(nombre) {

    const g = new THREE.Group();
    const color = alimentos[nombre]?.color || 0xffffff;

    if (nombre==="Tomate") {

        esfera(g,0.25,0,0.24,0,color,1.1,0.9,1.1);

        for (let i=0;i<5;i++) {
            const a=i*Math.PI*2/5;

            const hoja=esfera(g,0.10,
                Math.cos(a)*0.09,
                0.47,
                Math.sin(a)*0.09,
                0x347b29,1.5,0.15,0.5);

            hoja.rotation.y=-a;
        }

    } else if (nombre==="Zanahoria") {

        const m= objeto(
            new THREE.ConeGeometry(0.16,0.62,24),
            color,0,0.2,0,g
        );

        m.rotation.z=Math.PI/2;

        for(let i=0;i<4;i++) {
            esfera(g,0.12,0.33,0.25,i*0.04-0.06,
                0x3b8a32,1.6,0.18,0.5);
        }

    } else if (nombre==="Lechuga" || nombre==="Brócoli") {

        for(let i=0;i<15;i++) {

            const a=i*2.4;

            esfera(g,0.17,
                Math.cos(a)*0.15,
                0.20+(i%3)*0.06,
                Math.sin(a)*0.15,
                i%2 ? color : 0x438b32,
                1.15,0.85,1
            );
        }

    } else if (nombre==="Carne" ||
               nombre==="Salmón" ||
               nombre==="Jamón") {

        caja(g,0.7,0.05,0.48,0,0.03,0,0xe7e7e7);

        esfera(g,0.32,0,0.13,0,color,1,0.25,0.63);

        for(let i=0;i<4;i++) {

            const veta=caja(g,0.025,0.012,0.30,
                i*0.12-0.18,0.206,0,0xf0d4bd);

            veta.rotation.y=0.4;
        }

    } else if(nombre==="Pollo") {

        caja(g,0.7,0.05,0.5,0,0.03,0,0xffffff);

        esfera(g,0.26,0,0.17,0,color,1.2,0.48,0.8);

        capsula(g,0.06,0.22,0.28,0.13,0,0xf1e5d1)
            .rotation.z=Math.PI/2;

    } else if(nombre==="Queso") {

        const q=objeto(
            new THREE.CylinderGeometry(0.28,0.28,0.18,3),
            color,0,0.09,0,g
        );

        q.rotation.y=0.5;

    } else if(nombre==="Pan") {

        esfera(g,0.28,0,0.2,0,color,1.2,0.65,1);

        esfera(g,0.27,0,0.11,0,0xe2b66c,
            1.2,0.25,1);

        for(let i=0;i<8;i++) {
            esfera(g,0.018,
                Math.cos(i*2.4)*0.17,
                0.36,
                Math.sin(i*2.4)*0.14,
                0xffe6ad,1.5,0.35,0.7);
        }

    } else if(nombre==="Pasta" || nombre==="Arroz") {

        caja(g,0.35,0.62,0.19,
            0,0.31,0,color);

        caja(g,0.36,0.16,0.20,
            0,0.42,0,0x993c29);

    } else if(nombre==="Masa") {

        cilindro(g,0.32,0.32,0.07,
            0,0.05,0,color);

    } else {

        esfera(g,0.25,0,0.22,0,color,
            1.1,0.9,0.85);
    }

    return g;
}

// ==========================================
// SUPERMERCADO
// ==========================================

function crearMercado() {

    const sectores = [
        {id:"verduras", nombre:"FRUTAS Y VERDURAS", x:-15,z:-15},
        {id:"carnes", nombre:"CARNICERÍA", x:0,z:-15,frio:true},
        {id:"pescados", nombre:"PESCADERÍA", x:15,z:-15,frio:true},
        {id:"panaderia", nombre:"PANADERÍA", x:-15,z:2},
        {id:"despensa", nombre:"DESPENSA", x:0,z:2},
        {id:"lacteos", nombre:"LÁCTEOS", x:15,z:2,frio:true}
    ];

    sectores.forEach(s => {

        const lista=Object.keys(alimentos).filter(
            n=>alimentos[n].sector===s.id
        );

        const ancho=Math.max(5,lista.length*1.7);

        caja(escena,ancho,1.2,3,
            s.x,0.6,s.z,
            s.frio ? 0x9daab0 : 0x765334,
            s.frio ? 0.55 : 0);

        caja(escena,ancho+0.2,0.15,3.2,
            s.x,1.25,s.z,0xd5d5cf,0.25);

        registrarObstaculo(s.x,s.z,ancho,3);

        if(s.frio) {

            caja(escena,ancho,1.8,0.16,
                s.x,2.1,s.z-1.45,0xb4cbd5,0.4);

            const vidrio=new THREE.Mesh(
                new THREE.BoxGeometry(ancho,0.65,0.07),
                new THREE.MeshPhysicalMaterial({
                    color:0xc8eaff,
                    transparent:true,
                    opacity:0.20,
                    roughness:0.12
                })
            );

            vidrio.position.set(s.x,1.62,s.z+1.45);
            escena.add(vidrio);

            caja(escena,ancho,0.10,0.15,
                s.x,2.95,s.z-1.35,0xc8f5ff);

            cartel("REFRIGERADO",
                s.x,3.4,s.z,escena,3);
        }

        cartel(s.nombre,
            s.x,4.2,s.z,escena,ancho);

        lista.forEach((nombre,i) => {

            const x=s.x+(i-(lista.length-1)/2)*1.7;

            for(let j=0;j<3;j++) {

                const alimento=crearAlimento(nombre);

                alimento.position.set(
                    x+(j-1)*0.4,
                    1.34,
                    s.z+0.25
                );

                escena.add(alimento);
            }

            cartel(nombre,x,2.15,s.z+1.6,
                escena,1.6);

            productos.push({
                nombre,
                x,
                z:s.z+2
            });
        });
    });

    cartel("ENTRADA",
        0,3,18,escena,5);
}

// ==========================================
// ARENA DE COCINA
// ==========================================

function crearMeson(x,z,numero) {

    caja(escena,4.4,1.1,2.4,
        x,0.55,z,0x42484e,0.55);

    caja(escena,4.6,0.15,2.6,
        x,1.18,z,0xc7c9c9,0.65);

    // Tabla de cortar

    caja(escena,1.35,0.09,0.85,
        x+0.2,1.3,z,0xb88b53);

    // Cocina de inducción

    caja(escena,1.3,0.07,1.35,
        x-1.4,1.3,z,0x14171a);

    for(let i=0;i<4;i++) {

        cilindro(escena,0.25,0.25,0.025,
            x-1.7+(i%2)*0.6,
            1.35,
            z-0.3+Math.floor(i/2)*0.6,
            0x46494c);
    }

    // Sartén

    cilindro(escena,0.32,0.26,0.12,
        x-1.45,1.43,z-0.25,0x202020);

    caja(escena,0.65,0.06,0.08,
        x-0.95,1.45,z-0.25,0x181818);

    // Lavaplatos

    caja(escena,0.9,0.07,0.9,
        x+1.5,1.3,z,0x6c7c85,0.7);

    cilindro(escena,0.045,0.045,0.5,
        x+1.5,1.53,z-0.45,0xc8cdd0);

    caja(escena,0.07,0.07,0.35,
        x+1.5,1.78,z-0.3,0xc8cdd0,0.8);

    cartel(numero===0 ? "TU COCINA" : "CHEF "+(numero+1),
        x,2.9,z,escena,4);

    registrarObstaculo(x,z,4.6,2.6);
}

function crearCocina() {

    const cantidad=niveles[nivelActual-1].participantes;

    for(let i=0;i<cantidad;i++) {

        const x=-15+(i%4)*10;
        const z=-9+Math.floor(i/4)*8;

        crearMeson(x,z,i);

        if(i===0) {

            estaciones.push({
                tipo:"cocina",
                x,
                z:z+2.5,
                nombre:"Tu estación de cocina"
            });
        }
    }

    // Sector de hornos independiente

    for(let i=0;i<4;i++) {

        const z=-15+i*5;

        caja(escena,2.5,3.3,3.4,
            20,1.65,z,0xa0a8ad,0.65);

        for(let j=0;j<2;j++) {

            caja(escena,0.09,1.15,2.7,
                18.7,0.8+j*1.45,z,0x22272d);

            caja(escena,0.10,0.12,2.2,
                18.6,1.35+j*1.45,z,0xc9c9c9,0.7);

            caja(escena,0.10,0.10,0.35,
                18.6,1.55+j*1.45,z,0xd88b35);
        }

        registrarObstaculo(20,z,2.5,3.4);

        estaciones.push({
            tipo:"horno",
            x:17.8,
            z,
            nombre:"Horno "+(i+1)
        });
    }

    cartel("SECTOR DE HORNOS",
        19,4.8,-7,escena,7);

    // Mesa del jurado

    caja(escena,12,1.3,2.7,
        0,0.65,21,0x65492f);

    registrarObstaculo(0,21,12,2.7);

    cartel("JURADO",
        0,3.5,21,escena,6);

    for(let i=0;i<3;i++) {

        const juez=crearChef({
            ...perfil,
            uniforme:"#222222",
            gorro:"ninguno"
        });

        juez.position.set(-4+i*4,0,23);
        juez.rotation.y=Math.PI;
        escena.add(juez);
    }

    estaciones.push({
        tipo:"jurado",
        x:0,
        z:18.5,
        nombre:"Mesa del jurado"
    });
}

// ==========================================
// CONSTRUIR EL ESCENARIO
// ==========================================

function limpiarEscena() {

    if(!escena) return;

    escena.traverse(o => {

        o.geometry?.dispose();

        if(o.material) {

            const lista=Array.isArray(o.material)
                ? o.material : [o.material];

            lista.forEach(m=>{
                m.map?.dispose();
                m.dispose();
            });
        }
    });
}

function construirEscenario() {

    limpiarEscena();

    escena=new THREE.Scene();

    productos=[];
    estaciones=[];
    competidores=[];
    obstaculos=[];

    crearSala();

    if(fase==="compras") {
        crearMercado();
    } else {
        crearCocina();
    }

    jugador=crearChef(perfil);

    jugador.position.set(
        fase==="compras" ? 0 : -15,
        0,
        fase==="compras" ? 17 : -6.5
    );

    escena.add(jugador);

    const cantidad=niveles[nivelActual-1].participantes;

    for(let i=1;i<cantidad;i++) {

        const colores=[
            "#ffffff","#254b83","#a62e35","#222222"
        ];

        const chef=crearChef({
            ...perfil,
            uniforme:colores[i%4]
        });

        chef.position.set(
            fase==="compras"
                ? -18+(i%7)*5
                : -15+(i%4)*10,
            0,
            fase==="compras"
                ? 10+Math.floor(i/7)*4
                : -6.5+Math.floor(i/4)*8
        );

        escena.add(chef);

        competidores.push({
            chef,
            objetivo:new THREE.Vector3(
                Math.random()*35-17.5,
                0,
                Math.random()*35-17.5
            )
        });
    }

    camara.position.set(
        jugador.position.x,
        9,
        jugador.position.z+12
    );
}

// ==========================================
// MENSAJES Y RECETA
// ==========================================

function notificar(texto) {

    if(!$("notificacion")) return;

    $("notificacion").textContent=texto;
    $("notificacion").hidden=false;

    clearTimeout(aviso);

    aviso=setTimeout(()=>{
        $("notificacion").hidden=true;
    },2800);
}

function formato(segundos) {

    segundos=Math.max(0,Math.ceil(segundos));

    return String(Math.floor(segundos/60))
        .padStart(2,"0")+
        ":"+
        String(segundos%60).padStart(2,"0");
}

function actualizarReceta() {

    $("receta").textContent=recetaActual.nombre;

    $("lista-receta").replaceChildren();

    recetaActual.ingredientes.forEach(nombre=>{

        const li=document.createElement("li");

        li.textContent=
            alimentos[nombre].icono+" "+nombre;

        if(inventario[nombre]) {
            li.classList.add("recogido");
        }

        $("lista-receta").append(li);
    });

    $("pasos-receta").replaceChildren();

    recetaActual.pasos.forEach(paso=>{

        const li=document.createElement("li");
        li.textContent=paso;
        $("pasos-receta").append(li);
    });

    const total=recetaActual.ingredientes.filter(
        n=>inventario[n]
    ).length;

    $("progreso-receta").textContent=
        total+"/"+recetaActual.ingredientes.length+
        " ingredientes recogidos";

    $("fin-compras").hidden=
        fase!=="compras" ||
        total!==recetaActual.ingredientes.length;
}

function actualizarInventario() {

    $("ingredientes").replaceChildren();

    Object.entries(inventario).forEach(([nombre,estado])=>{

        const div=document.createElement("div");

        div.className="ingrediente";

        if(estado==="Listo") {
            div.classList.add("preparado");
        }

        if(estado==="Quemado") {
            div.classList.add("quemado");
        }

        div.textContent=
            alimentos[nombre].icono+" "+
            nombre+" · "+estado;

        $("ingredientes").append(div);
    });

    if(pizzaArmada) {

        const div=document.createElement("div");
        div.className="ingrediente";
        div.textContent="🍕 Pizza · "+pizzaEstado;

        $("ingredientes").append(div);
    }

    actualizarReceta();
}

// ==========================================
// INICIAR COMPETENCIA
// ==========================================

function iniciarJuego() {

    const opciones=nivelActual===1
        ? recetas.slice(0,2)
        : recetas.slice(0,Math.min(6,nivelActual+1));

    recetaActual=opciones[
        Math.floor(Math.random()*opciones.length)
    ];

    $("pantalla-juego").hidden=false;

    $("nivel").textContent="Nivel "+nivelActual;

    $("participantes").textContent=
        niveles[nivelActual-1].participantes+
        " participantes";

    $("fase").textContent="Selección de ingredientes";

    fase="compras";
    inventario={};
    cocciones={};
    pizzaArmada=false;
    pizzaEstado="";
    jugando=true;

    const contenedor=$("escenario-3d");

    camara=new THREE.PerspectiveCamera(
        48,
        contenedor.clientWidth/contenedor.clientHeight,
        0.1,150
    );

    renderizador=crearRender(contenedor);

    construirEscenario();
    actualizarInventario();

    reloj=new THREE.Clock();

    finFase=Date.now()+60000;

    intervalo=setInterval(actualizarTiempo,200);

    actualizarTiempo();
    animar();

    notificar("¡Tienes un minuto para buscar los ingredientes!");
}

function actualizarTiempo() {

    if(!jugando) return;

    tiempo=Math.max(0,(finFase-Date.now())/1000);

    $("temporizador").textContent=formato(tiempo);

    $("temporizador").classList.toggle(
        "urgente",tiempo<=15
    );

    actualizarCocciones();

    if(tiempo<=0) {

        if(fase==="compras") {
            comenzarCocina();
        } else {
            finalizarCompetencia();
        }
    }
}

function comenzarCocina() {

    if(!jugando || fase!=="compras") return;

    fase="cocina";

    $("fase").textContent="Preparación y cocción";

    $("fin-compras").hidden=true;
    $("entregar-plato").hidden=false;

    construirEscenario();
    actualizarInventario();

    finFase=Date.now()+300000;

    $("temporizador").textContent="05:00";

    notificar("¡A cocinar! Acércate a tu mesón y presiona E.");

    sonido(850);
}

window.finCompras=()=>{

    if(recetaActual.ingredientes.every(
        n=>inventario[n]
    )) {
        comenzarCocina();
    }
};

// ==========================================
// MOVIMIENTO E INTERACCIÓN
// ==========================================

function distancia(obj) {

    return Math.hypot(
        jugador.position.x-obj.x,
        jugador.position.z-obj.z
    );
}

function cercano(lista,max=3) {

    return lista
        .filter(o=>distancia(o)<=max)
        .sort((a,b)=>distancia(a)-distancia(b))[0];
}

function interactuar() {

    if(!jugando || Date.now()<accionHasta) return;

    if(fase==="compras") {

        const producto=cercano(productos,2.8);

        if(!producto) {

            notificar("Acércate a un ingrediente.");
            return;
        }

        if(inventario[producto.nombre]) {

            notificar("Ya tienes "+producto.nombre);
            return;
        }

        inventario[producto.nombre]="Sin preparar";

        actualizarInventario();

        notificar("Recogiste "+producto.nombre);
        sonido();

        if(recetaActual.ingredientes.every(
            n=>inventario[n]
        )) {
            notificar("¡Ingredientes completos! Ya puedes ir a cocinar.");
        }

    } else {

        const estacion=cercano(estaciones,3);

        if(!estacion) {

            notificar("Acércate a tu cocina o a los hornos.");
            return;
        }

        if(estacion.tipo==="jurado") {
            finalizarCompetencia();
            return;
        }

        mostrarAcciones(estacion);
    }
}

// ==========================================
// ACCIONES DE PREPARACIÓN
// ==========================================

function botonAccion(texto,funcion) {

    const b=document.createElement("button");

    b.textContent=texto;
    b.onclick=funcion;

    $("acciones-disponibles").append(b);
}

function mostrarAcciones(estacion) {

    $("panel-acciones").hidden=false;

    $("titulo-acciones").textContent=estacion.nombre;

    $("acciones-disponibles").replaceChildren();

    if(Date.now()<accionHasta) return;

    const esPizza=recetaActual.nombre==="Pizza de jamón";

    Object.entries(inventario).forEach(([nombre,estado])=>{

        if(estado!=="Sin preparar") return;

        if(esPizza && recetaActual.ingredientes.includes(nombre)) {

            if(estacion.tipo==="cocina") {

                botonAccion(
                    nombre==="Masa"
                        ? "Estirar masa"
                        : "Preparar "+nombre,
                    ()=>preparar(nombre,estacion)
                );
            }

            return;
        }

        const dato=tiempos[nombre];

        if(dato && dato.lugar===estacion.tipo) {

            botonAccion(
                (estacion.tipo==="horno"
                    ? "Hornear "
                    : "Cocinar ")+nombre,
                ()=>iniciarCoccion(nombre,estacion)
            );

        } else if(!dato && estacion.tipo==="cocina") {

            botonAccion(
                "Preparar "+nombre,
                ()=>preparar(nombre,estacion)
            );
        }
    });

    if(esPizza && estacion.tipo==="cocina" &&
        !pizzaArmada &&
        recetaActual.ingredientes.every(
            n=>inventario[n]==="Listo"
        )) {

        botonAccion("Armar pizza",()=>{

            if(distancia(estacion)>3) return;

            pizzaArmada=true;
            pizzaEstado="Sin hornear";

            actualizarInventario();
            mostrarAcciones(estacion);

            notificar("Pizza armada. Llévala al horno.");
        });
    }

    if(esPizza && estacion.tipo==="horno" &&
        pizzaArmada && pizzaEstado==="Sin hornear") {

        botonAccion(
            "Hornear pizza",
            ()=>iniciarCoccion("Pizza",estacion)
        );
    }

    if(!$("acciones-disponibles").children.length) {

        $("acciones-disponibles").textContent=
            "No hay preparaciones disponibles aquí.";
    }
}

function preparar(nombre,estacion) {

    if(!jugando ||
        distancia(estacion)>3 ||
        Date.now()<accionHasta ||
        inventario[nombre]!=="Sin preparar") return;

    accionHasta=Date.now()+3000;
    accionIngrediente=nombre;
    accionLugar=estacion;

    $("panel-acciones").hidden=true;

    notificar("Preparando "+nombre+"...");
}

function terminarPreparacion() {

    if(!accionIngrediente) return;

    inventario[accionIngrediente]="Listo";

    notificar(accionIngrediente+" preparado.");

    accionIngrediente="";
    accionHasta=0;

    actualizarInventario();

    if(accionLugar && distancia(accionLugar)<=3) {
        mostrarAcciones(accionLugar);
    }

    sonido(750);
}

// ==========================================
// SISTEMA DE COCCIÓN
// ==========================================

function iniciarCoccion(nombre,estacion) {

    if(!jugando ||
        distancia(estacion)>3 ||
        Date.now()<accionHasta ||
        cocciones[nombre]) return;

    const dato=tiempos[nombre];

    if(dato.lugar!==estacion.tipo) return;

    if(nombre==="Pizza") {

        if(pizzaEstado!=="Sin hornear") return;
        pizzaEstado="Cocinando";

    } else {

        if(inventario[nombre]!=="Sin preparar") return;
        inventario[nombre]="Cocinando";
    }

    const ocupadas=Object.values(cocciones).filter(
        c=>c.estacion===estacion
    ).length;

    if(ocupadas>=(estacion.tipo==="horno"?1:4)) {

        if(nombre==="Pizza") {
            pizzaEstado="Sin hornear";
        } else {
            inventario[nombre]="Sin preparar";
        }

        notificar("Esta estación está ocupada.");
        return;
    }

    cocciones[nombre]={
        inicio:Date.now(),
        estacion,
        ...dato,
        avisado:false
    };

    accionHasta=Date.now()+1200;

    actualizarInventario();
    mostrarAcciones(estacion);
    actualizarCocciones();

    notificar(nombre+" en cocción.");
}

function estadoCoccion(c) {

    const t=(Date.now()-c.inicio)/1000;

    if(t<c.coccion) return "Cocinando";

    if(t<c.coccion+c.margen) return "Listo";

    if(t<c.quemado) return "Sobrecocido";

    return "Quemado";
}

function actualizarCocciones() {

    const panel=$("panel-coccion");

    if(!panel) return;

    panel.hidden=Object.keys(cocciones).length===0;

    const lista=$("temporizadores-coccion");

    lista.replaceChildren();

    Object.entries(cocciones).forEach(([nombre,c])=>{

        const transcurrido=(Date.now()-c.inicio)/1000;
        const estado=estadoCoccion(c);

        if(estado==="Listo" && !c.avisado) {

            c.avisado=true;
            notificar("¡"+nombre+" listo para retirar!");
            sonido(950);
        }

        const tarjeta=document.createElement("div");

        tarjeta.className="tarjeta-coccion";

        if(estado==="Listo") tarjeta.classList.add("lista");

        if(estado==="Quemado") tarjeta.classList.add("quemada");

        const titulo=document.createElement("h3");
        titulo.textContent=nombre;

        const estadoTexto=document.createElement("p");
        estadoTexto.textContent=estado;

        const contador=document.createElement("div");
        contador.className="tiempo-coccion";

        contador.textContent=formato(
            estado==="Cocinando"
                ? c.coccion-transcurrido
                : estado==="Listo"
                ? c.coccion+c.margen-transcurrido
                : c.quemado-transcurrido
        );

        const barra=document.createElement("div");
        barra.className="barra-coccion";

        const progreso=document.createElement("div");
        progreso.className="progreso-coccion";

        progreso.style.width=
            Math.min(100,transcurrido/c.quemado*100)+"%";

        barra.append(progreso);

        const lugar=document.createElement("p");

        lugar.textContent=c.estacion.nombre;

        const retirar=document.createElement("button");

        retirar.textContent="RETIRAR";

        retirar.onclick=()=>retirarAlimento(nombre);

        tarjeta.append(
            titulo,estadoTexto,contador,barra,lugar,retirar
        );

        lista.append(tarjeta);
    });
}

function retirarAlimento(nombre) {

    const c=cocciones[nombre];

    if(!c || !jugando) return;

    if(distancia(c.estacion)>3) {

        notificar("Debes volver a "+c.estacion.nombre);
        return;
    }

    let estado=estadoCoccion(c);

    if(estado==="Cocinando") estado="Crudo";

    if(nombre==="Pizza") {

        pizzaEstado=estado;

    } else {

        inventario[nombre]=estado;
    }

    delete cocciones[nombre];

    accionHasta=Date.now()+1000;

    actualizarInventario();
    actualizarCocciones();

    notificar(nombre+" · "+estado);

    sonido(estado==="Listo"?850:250);
}

// ==========================================
// ANIMACIÓN PRINCIPAL
// ==========================================

function animar() {

    if(!jugando) return;

    animacion=requestAnimationFrame(animar);

    const dt=Math.min(reloj.getDelta(),0.05);
    const t=performance.now()/1000;

    if(accionIngrediente && Date.now()>=accionHasta) {
        terminarPreparacion();
    }

    const cocinando=Date.now()<accionHasta;

    let dx=0,dz=0;

    if(teclas.w || teclas.arrowup) dz-=1;
    if(teclas.s || teclas.arrowdown) dz+=1;
    if(teclas.a || teclas.arrowleft) dx-=1;
    if(teclas.d || teclas.arrowright) dx+=1;

    const caminando=!cocinando && (dx!==0 || dz!==0);

    if(caminando) {

        const l=Math.hypot(dx,dz);

        dx/=l;
        dz/=l;

        const velocidad=8;

        const x=jugador.position.x+dx*velocidad*dt;
        const z=jugador.position.z+dz*velocidad*dt;

        if(puedeMover(x,jugador.position.z)) {
            jugador.position.x=x;
        }

        if(puedeMover(jugador.position.x,z)) {
            jugador.position.z=z;
        }

        jugador.rotation.y=Math.atan2(dx,dz);

        $("panel-acciones").hidden=true;
    }

    animarChef(jugador,caminando,t,cocinando);

    competidores.forEach((c,i)=>{

        if(fase==="cocina") {

            animarChef(c.chef,false,t+i,true);
            return;
        }

        const d=c.objetivo.clone().sub(c.chef.position);

        if(d.length()<1) {

            c.objetivo.set(
                Math.random()*38-19,
                0,
                Math.random()*38-19
            );
        }

        d.normalize();

        const nx=c.chef.position.x+d.x*2.8*dt;
        const nz=c.chef.position.z+d.z*2.8*dt;

        if(puedeMover(nx,nz)) {

            c.chef.position.set(nx,0,nz);

        } else {

            c.objetivo.set(
                Math.random()*38-19,
                0,
                Math.random()*38-19
            );
        }

        c.chef.rotation.y=Math.atan2(d.x,d.z);

        animarChef(c.chef,true,t+i);
    });

    const objetivo=new THREE.Vector3(
        jugador.position.x,
        9,
        jugador.position.z+12
    );

    camara.position.lerp(objetivo,0.09);

    camara.lookAt(
        jugador.position.x,
        1,
        jugador.position.z-2
    );

    const cerca=cercano(
        fase==="compras"?productos:estaciones,
        3
    );

    $("ayuda-interaccion").textContent=cerca
        ? "E · "+(cerca.nombre)
        : "WASD para caminar · E para interactuar";

    renderizador.render(escena,camara);
}

// ==========================================
// JURADO Y RESULTADOS
// ==========================================

function finalizarCompetencia() {

    if(!jugando) return;

    jugando=false;

    clearInterval(intervalo);
    cancelAnimationFrame(animacion);

    let puntos=0;

    const valores={
        "Listo":1,
        "Sobrecocido":0.5,
        "Sin preparar":0.2,
        "Crudo":0,
        "Cocinando":0,
        "Quemado":0
    };

    recetaActual.ingredientes.forEach(nombre=>{

        puntos+=valores[inventario[nombre]] || 0;
    });

    let nota=Math.round(
        puntos/recetaActual.ingredientes.length*100
    );

    if(recetaActual.nombre==="Pizza de jamón") {

        nota=Math.round(
            nota*0.4+
            (valores[pizzaEstado]||0)*60
        );
    }

    const extras=Object.keys(inventario).filter(
        n=>!recetaActual.ingredientes.includes(n)
    ).length;

    nota=Math.max(0,nota-extras*3);

    const aprobado=nota>=70;

    const premio=nota*2+(aprobado?50:0);

    monedas+=premio;

    guardar("chefMonedas03",monedas);

    if(aprobado && nivelActual<niveles.length) {

        desbloqueado=Math.max(
            desbloqueado,nivelActual+1
        );

        guardar("chefNivel03",desbloqueado);
    }

    $("pantalla-juego").hidden=true;
    $("pantalla-resultados").hidden=false;

    $("resultado-plato").textContent=recetaActual.nombre;

    $("resultado-puntuacion").textContent=nota+"/100";

    $("evaluacion-jurado").textContent=
        nota>=90
            ? "Excelente preparación y control de cocción."
            : aprobado
            ? "Buen plato. Puedes mejorar algunos detalles."
            : "Debes mejorar la preparación y los tiempos.";

    $("clasificacion").textContent=
        aprobado
            ? "¡Competencia superada!"
            : "Inténtalo nuevamente.";

    $("recompensa").textContent=
        "Monedas obtenidas: "+premio;

    $("siguiente-nivel").hidden=
        !aprobado || nivelActual>=niveles.length;

    limpiarEscena();
    renderizador.dispose();
}

window.entregarPlato=()=>{

    const jurado=cercano(
        estaciones.filter(e=>e.tipo==="jurado"),4
    );

    if(!jurado) {

        notificar("Lleva tu plato hasta la mesa del jurado.");
        return;
    }

    finalizarCompetencia();
};

window.avanzarNivel=()=>{

    location.href="jugar.html?nivel="+
        Math.min(nivelActual+1,niveles.length);
};

window.solicitarSalida=()=>{

    $("dialogo-salida").showModal();
};

window.cancelarSalida=()=>{

    $("dialogo-salida").close();
};

window.confirmarSalida=()=>{

    location.href="index.html";
};

// ==========================================
// CONTROLES DE COMPUTADOR Y CELULAR
// ==========================================

function controles() {

    window.addEventListener("keydown",e=>{

        const k=e.key.toLowerCase();

        if(["w","a","s","d","arrowup","arrowdown",
            "arrowleft","arrowright","e"].includes(k)) {

            e.preventDefault();
        }

        teclas[k]=true;

        if(k==="e" && !e.repeat) interactuar();
    });

    window.addEventListener("keyup",e=>{

        teclas[e.key.toLowerCase()]=false;
    });

    window.addEventListener("blur",()=>{

        teclas={};
    });

    const mapa={
        arriba:"w",
        abajo:"s",
        izquierda:"a",
        derecha:"d"
    };

    Object.entries(mapa).forEach(([id,tecla])=>{

        const b=$(id);

        if(!b) return;

        b.addEventListener("pointerdown",e=>{

            e.preventDefault();
            b.setPointerCapture(e.pointerId);
            teclas[tecla]=true;
        });

        ["pointerup","pointercancel","lostpointercapture"]
            .forEach(evento=>{

                b.addEventListener(evento,()=>{
                    teclas[tecla]=false;
                });
            });
    });

    $("interactuar").onclick=interactuar;
}

// ==========================================
// PERSONALIZACIÓN DEL CHEF
// ==========================================

function actualizarSaldo() {

    document.querySelectorAll(".saldo").forEach(e=>{

        e.textContent=monedas;
    });
}

function datosFormulario() {

    return {
        nombre:$("nombre-chef").value.trim() || "Mi chef",
        genero:$("genero").value,
        piel:$("piel").value,
        cabello:$("cabello").value,
        uniforme:$("uniforme").value,
        gorro:$("gorro").value
    };
}

function actualizarVistaChef() {

    let rotacion=0;

    if(vistaChef) {

        rotacion=vistaChef.rotation.y;

        escenaChef.remove(vistaChef);

        vistaChef.traverse(o=>{

            o.geometry?.dispose();
            o.material?.dispose();
        });
    }

    vistaChef=crearChef(datosFormulario());

    vistaChef.rotation.y=rotacion;

    escenaChef.add(vistaChef);
}

function personalizar() {

    $("pantalla-personaje").hidden=false;

    actualizarSaldo();

    $("nombre-chef").value=perfil.nombre;
    $("genero").value=perfil.genero;
    $("piel").value=perfil.piel;
    $("cabello").value=perfil.cabello;
    $("uniforme").value=perfil.uniforme;
    $("gorro").value=perfil.gorro;

    [...$("uniforme").options].forEach(o=>{

        if(!compras.includes(o.value)) {
            o.disabled=true;
            o.textContent+=" · Bloqueado";
        }
    });

    if(!compras.includes(perfil.uniforme)) {
        $("uniforme").value="#ffffff";
    }

    const contenedor=$("personaje-3d");

    escenaChef=new THREE.Scene();

    escenaChef.background=new THREE.Color(0x30343b);

    luces(escenaChef);

    camaraChef=new THREE.PerspectiveCamera(
        38,
        contenedor.clientWidth/contenedor.clientHeight,
        0.1,100
    );

    camaraChef.position.set(0,1.6,6.5);
    camaraChef.lookAt(0,1.4,0);

    renderChef=crearRender(contenedor);

    cilindro(escenaChef,1.2,1.3,0.18,
        0,-0.09,0,0x6a6257);

    actualizarVistaChef();

    ["genero","piel","cabello","uniforme","gorro"]
        .forEach(id=>{

            $(id).addEventListener(
                "change",actualizarVistaChef
            );
        });

    function animarVista() {

        requestAnimationFrame(animarVista);

        renderChef.render(escenaChef,camaraChef);
    }

    animarVista();
}

window.girarPersonaje=sentido=>{

    if(vistaChef) vistaChef.rotation.y+=sentido*0.4;
};

window.guardarPersonaje=()=>{

    const datos=datosFormulario();

    if(!compras.includes(datos.uniforme)) return;

    guardar("chefPerfil03",datos);

    location.href="index.html";
};

// ==========================================
// TIENDA
// ==========================================

function mostrarTienda() {

    $("pantalla-tienda").hidden=false;

    actualizarSaldo();

    const contenedor=$("productos-tienda");

    contenedor.replaceChildren();

    uniformes.forEach(u=>{

        const tarjeta=document.createElement("div");

        tarjeta.className="producto-tienda";

        const muestra=document.createElement("div");

        muestra.style.cssText=
            "height:100px;border-radius:8px;background:"+
            u.color;

        const titulo=document.createElement("h3");
        titulo.textContent=u.nombre;

        const precio=document.createElement("p");

        precio.textContent=
            u.precio===0
                ? "Gratis"
                : "🪙 "+u.precio+" monedas";

        const boton=document.createElement("button");

        const adquirido=compras.includes(u.color);

        boton.textContent=adquirido
            ? "ADQUIRIDO"
            : "COMPRAR";

        boton.disabled=adquirido || monedas<u.precio;

        boton.onclick=()=>{

            if(monedas<u.precio ||
                compras.includes(u.color)) return;

            monedas-=u.precio;
            compras.push(u.color);

            guardar("chefMonedas03",monedas);
            guardar("chefCompras03",compras);

            $("mensaje-tienda").textContent=
                "Uniforme adquirido correctamente.";

            mostrarTienda();
        };

        tarjeta.append(muestra,titulo,precio,boton);

        contenedor.append(tarjeta);
    });
}

// ==========================================
// NIVELES
// ==========================================

function mostrarNiveles() {

    $("pantalla-niveles").hidden=false;

    actualizarSaldo();

    niveles.forEach((n,i)=>{

        const tarjeta=document.createElement("div");
        tarjeta.className="tarjeta-nivel";

        const titulo=document.createElement("h3");

        titulo.textContent=
            "Nivel "+(i+1)+" · "+n.nombre;

        const descripcion=document.createElement("p");

        descripcion.textContent=
            n.participantes+" participantes";

        const boton=document.createElement("button");

        boton.disabled=i+1>desbloqueado;

        boton.textContent=boton.disabled
            ? "🔒 BLOQUEADO"
            : "JUGAR";

        boton.onclick=()=>{

            location.href="jugar.html?nivel="+(i+1);
        };

        tarjeta.append(titulo,descripcion,boton);

        $("lista-niveles").append(tarjeta);
    });
}

// ==========================================
// CONFIGURACIÓN
// ==========================================

function mostrarConfiguracion() {

    $("pantalla-configuracion").hidden=false;

    $("calidad").value=config.calidad;
    $("volumen").value=config.volumen;
}

window.guardarConfiguracion=()=>{

    guardar("chefConfig03",{
        calidad:$("calidad").value,
        volumen:Number($("volumen").value)
    });

    $("mensaje-configuracion").textContent=
        "Configuración guardada correctamente.";
};

// ==========================================
// ADAPTACIÓN DE PANTALLA
// ==========================================

window.addEventListener("resize",()=>{

    if(renderizador && camara && $("escenario-3d")) {

        const c=$("escenario-3d");

        if(c.clientWidth && c.clientHeight) {

            camara.aspect=c.clientWidth/c.clientHeight;
            camara.updateProjectionMatrix();

            renderizador.setSize(
                c.clientWidth,c.clientHeight
            );
        }
    }

    if(renderChef && camaraChef && $("personaje-3d")) {

        const c=$("personaje-3d");

        camaraChef.aspect=c.clientWidth/c.clientHeight;
        camaraChef.updateProjectionMatrix();

        renderChef.setSize(
            c.clientWidth,c.clientHeight
        );
    }
});

// ==========================================
// INICIO DE CADA PÁGINA
// ==========================================

try {

    switch(pagina) {

        case "jugar":
            controles();
            iniciarJuego();
            break;

        case "personaje":
            personalizar();
            break;

        case "tienda":
            mostrarTienda();
            break;

        case "niveles":
            mostrarNiveles();
            break;

        case "configuracion":
            mostrarConfiguracion();
            break;
    }

} catch(error) {

    console.error(error);

    const mensaje=document.createElement("div");

    mensaje.style.padding="25px";

    mensaje.textContent=
        "No se pudo iniciar Chef Arena: "+error.message;

    const volver=document.createElement("a");

    volver.href="index.html";
    volver.textContent="Volver al menú";

    mensaje.append(document.createElement("br"),volver);

    document.body.append(mensaje);
}
