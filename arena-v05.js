
import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ==========================================
// CHEF ARENA 0.5
// ==========================================

const $ = id => document.getElementById(id);
const pagina = document.body.dataset.page;

function leer(k,d) {
    try {
        return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch {
        return d;
    }
}

function guardar(k,v) {
    localStorage.setItem(k,JSON.stringify(v));
}

let monedas = leer("chefMonedas03",500);

const perfil = leer("chefPerfil03",{
    nombre:"Mi chef",
    genero:"masculino",
    piel:"#f1c7a5",
    cabello:"#201810",
    uniforme:"#ffffff",
    gorro:"clasico"
});

const config = leer("chefConfig03",{
    calidad:"media",
    volumen:70
});

let desbloqueado = leer(
    "chefNivel05",
    Math.min(90,1+(leer("chefNivel03",1)-1)*15)
);

const categorias = [
    "Chef principiante",
    "Chef aprendiz",
    "Chef profesional",
    "Chef experto",
    "Chef maestro",
    "Chef de élite"
];

const participantes = [4,6,8,10,12,16];

// ==========================================
// INGREDIENTES
// ==========================================

const alimentos = {};

function agregar(nombre,sector,color,icono,
                 tiempo=0,lugar="cocina") {

    alimentos[nombre]={
        nombre,sector,color,icono,tiempo,lugar
    };
}

agregar("Tomate","verduras",0xd32d25,"🍅");
agregar("Lechuga","verduras",0x469b39,"🥬");
agregar("Zanahoria","verduras",0xf58b21,"🥕");
agregar("Papa","verduras",0xb89a60,"🥔",20);
agregar("Cebolla","verduras",0xcda889,"🧅");
agregar("Brócoli","verduras",0x36772e,"🥦");
agregar("Pimentón","verduras",0xd32c24,"🫑");
agregar("Champiñón","verduras",0xc7b69d,"🍄");
agregar("Palta","verduras",0x8ca84d,"🥑");
agregar("Limón","verduras",0xe7d631,"🍋");

agregar("Carne","carnes",0xa83235,"🥩",25);
agregar("Pollo","carnes",0xe2b4a0,"🍗",35);
agregar("Cerdo","carnes",0xd88d8d,"🥩",30);
agregar("Jamón","carnes",0xc66d77,"🥓");
agregar("Tocino","carnes",0xba6562,"🥓",18);

agregar("Salmón","pescados",0xe78c70,"🐟",30,"horno");
agregar("Atún","pescados",0xb34b50,"🐟",25);
agregar("Camarón","pescados",0xe3a18a,"🍤",18);

agregar("Queso","lacteos",0xeac651,"🧀");
agregar("Mantequilla","lacteos",0xf1d987,"🧈");
agregar("Crema","lacteos",0xf1e9d7,"🥛");
agregar("Huevo","lacteos",0xe5d5bd,"🥚",15);

agregar("Pan","panaderia",0xc58a45,"🍞",10);
agregar("Masa","panaderia",0xe3cfa4,"🫓",35,"horno");

agregar("Pasta","despensa",0xe2c569,"🍝",30);
agregar("Arroz","despensa",0xf0e9d8,"🍚",35);
agregar("Quinoa","despensa",0xcbb98d,"🌾",25);
agregar("Harina","despensa",0xf2e6cf,"🌾");

[
    ["Sal",0xffffff],
    ["Pimienta",0x34302b],
    ["Orégano",0x637c35],
    ["Comino",0x9c7438],
    ["Merkén",0xb34323],
    ["Paprika",0xbb4125],
    ["Curry",0xc6a333],
    ["Cúrcuma",0xe2ac26],
    ["Canela",0x92562c],
    ["Ajo",0xe5d7ba]
].forEach(([n,c])=>agregar(n,"especias",c,"🧂"));

[
    "Albahaca","Cilantro","Perejil",
    "Romero","Tomillo","Menta"
].forEach(n=>agregar(n,"hierbas",0x41843c,"🌿"));

[
    ["Mayonesa",0xf3e4ad],
    ["Ketchup",0xb62920],
    ["Mostaza",0xd5b12c],
    ["Salsa BBQ",0x69341e],
    ["Salsa de soja",0x42281a],
    ["Pesto",0x52783c],
    ["Aceite de oliva",0xc6b947],
    ["Vinagre",0x9b6945],
    ["Miel",0xc78d25]
].forEach(([n,c])=>agregar(n,"salsas",c,"🫙"));

// ==========================================
// RECETAS Y 90 NIVELES
// ==========================================

const bases = [
    ["Hamburguesa",["Pan","Carne","Lechuga","Tomate","Queso"]],
    ["Ensalada de pollo",["Pollo","Lechuga","Tomate","Zanahoria"]],
    ["Pollo con papas",["Pollo","Papa","Zanahoria"]],
    ["Pasta boloñesa",["Pasta","Carne","Tomate","Cebolla"]],
    ["Salmón con arroz",["Salmón","Arroz","Brócoli"]],
    ["Pizza artesanal",["Masa","Tomate","Queso","Jamón"]],
    ["Cerdo a la parrilla",["Cerdo","Papa","Cebolla"]],
    ["Ensalada de camarones",["Camarón","Palta","Lechuga"]],
    ["Risotto de champiñones",["Arroz","Champiñón","Crema"]],
    ["Atún mediterráneo",["Atún","Quinoa","Pimentón"]],
    ["Pasta cremosa",["Pasta","Pollo","Crema","Queso"]],
    ["Hamburguesa gourmet",["Pan","Carne","Tocino","Queso"]],
    ["Bowl de quinoa",["Quinoa","Palta","Tomate","Brócoli"]],
    ["Pollo a las hierbas",["Pollo","Papa","Romero"]],
    ["Salmón gourmet",["Salmón","Quinoa","Limón","Brócoli"]]
];

const extras = [
    "Sal","Pimienta","Aceite de oliva","Ajo",
    "Orégano","Cebolla","Pimentón","Perejil",
    "Limón","Comino","Paprika","Mantequilla",
    "Cilantro","Champiñón","Tomillo","Merkén",
    "Romero","Vinagre","Mostaza","Albahaca",
    "Crema","Zanahoria","Brócoli","Miel"
];

const niveles = Array.from({length:90},(_,i)=>{

    const categoria=Math.floor(i/15);
    const subnivel=i%15+1;
    const base=bases[i%15];

    const ingredientes=[...base[1]];

    const objetivo=Math.max(
        ingredientes.length,
        4+categoria*3+Math.floor((subnivel-1)/4)
    );

    for(const nombre of extras) {

        if(ingredientes.length>=objetivo) break;

        if(!ingredientes.includes(nombre)) {
            ingredientes.push(nombre);
        }
    }

    return {
        numero:i+1,
        categoria,
        subnivel,
        nombre:base[0],
        ingredientes,
        participantes:participantes[categoria]
    };
});

const solicitado=Number(
    new URLSearchParams(location.search).get("nivel")
)||1;

const nivelActual=Math.max(
    1,Math.min(90,desbloqueado,Math.floor(solicitado))
);

const receta=niveles[nivelActual-1];

// ==========================================
// ESTADO DEL JUEGO
// ==========================================

let escena,camara,render,jugador,reloj;
let fase="compras";
let jugando=false;
let finFase=0;
let intervalo,frame;
let productos=[],estaciones=[],obstaculos=[];
let rivales=[];
let inventario={};
let cocciones={};
let teclas={};
let accion=null;
let plato=null;
let emplatados=[];
let llevando=false;
let entregado=false;
let tiempoEntrega=0;
let aviso;
let panelEstacion=null;

const visuales=new Map();

// ==========================================
// SONIDO
// ==========================================

let audio;

document.addEventListener("pointerdown",()=>{

    try {
        audio ??= new AudioContext();
        audio.resume();
    } catch {}

},{once:true});

function sonido(f=650) {

    if(!audio || audio.state!=="running" ||
       config.volumen<=0) return;

    const o=audio.createOscillator();
    const g=audio.createGain();

    o.frequency.value=f;
    g.gain.value=config.volumen/1200;

    o.connect(g);
    g.connect(audio.destination);

    o.start();

    g.gain.exponentialRampToValueAtTime(
        0.001,audio.currentTime+0.16
    );

    o.stop(audio.currentTime+0.17);
}

// ==========================================
// GEOMETRÍAS 3D
// ==========================================

function mesh(p,geo,c,x,y,z,metal=0) {

    const m=new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
            color:c,
            metalness:metal,
            roughness:metal?0.35:0.75
        })
    );

    m.position.set(x,y,z);
    m.castShadow=true;
    m.receiveShadow=true;

    p.add(m);

    return m;
}

function caja(p,w,h,d,x,y,z,c,metal=0) {
    return mesh(p,new THREE.BoxGeometry(w,h,d),
        c,x,y,z,metal);
}

function esfera(p,r,x,y,z,c,sx=1,sy=1,sz=1) {

    const m=mesh(p,
        new THREE.SphereGeometry(r,24,16),
        c,x,y,z
    );

    m.scale.set(sx,sy,sz);

    return m;
}

function cilindro(p,a,b,h,x,y,z,c,metal=0) {

    return mesh(p,
        new THREE.CylinderGeometry(a,b,h,24),
        c,x,y,z,metal
    );
}

function capsula(p,r,l,x,y,z,c) {

    return mesh(p,
        new THREE.CapsuleGeometry(r,l,8,16),
        c,x,y,z
    );
}

function eliminar(g) {

    if(!g) return;

    g.removeFromParent();

    g.traverse(o=>{

        o.geometry?.dispose();

        if(o.material) {

            const ms=Array.isArray(o.material)
                ?o.material:[o.material];

            ms.forEach(m=>{
                m.map?.dispose();
                m.dispose();
            });
        }
    });
}

function cartel(texto,x,y,z,padre,ancho=3) {

    const c=document.createElement("canvas");

    c.width=768;
    c.height=160;

    const ctx=c.getContext("2d");

    ctx.fillStyle="#192027";
    ctx.fillRect(0,0,768,160);

    ctx.strokeStyle="#d9b77b";
    ctx.lineWidth=5;
    ctx.strokeRect(3,3,762,154);

    ctx.fillStyle="#fff";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.font="bold 46px Arial";
    ctx.fillText(texto,384,80,720);

    const t=new THREE.CanvasTexture(c);

    t.colorSpace=THREE.SRGBColorSpace;

    const s=new THREE.Sprite(
        new THREE.SpriteMaterial({map:t})
    );

    s.position.set(x,y,z);
    s.scale.set(ancho,ancho*0.21,1);

    padre.add(s);

    return s;
}

// ==========================================
// CHEF CON PROPORCIONES HUMANAS
// ==========================================

function crearChef(datos) {

    const g=new THREE.Group();

    const piel=datos.piel;
    const ropa=datos.uniforme;
    const pelo=datos.cabello;

    const ancho=datos.genero==="femenino"?0.9:1;

    // Torso y uniforme

    esfera(g,0.36,0,1.48,0,
        ropa,ancho,1.15,0.62);

    cilindro(g,0.30*ancho,0.26*ancho,
        0.40,0,1.15,0,ropa);

    esfera(g,0.30,0,0.95,0,
        0x282b30,ancho,0.5,0.65);

    // Cuello y cabeza

    cilindro(g,0.095,0.12,0.22,
        0,1.91,0,piel);

    esfera(g,0.225,0,2.16,0,
        piel,0.86,1.2,0.91);

    esfera(g,0.17,0,2.04,0.025,
        piel,0.95,0.68,0.95);

    for(const lado of [-1,1]) {

        esfera(g,0.05,lado*0.195,
            2.15,0,piel,0.65,1.25,0.8);

        esfera(g,0.037,lado*0.075,
            2.19,0.181,0xf3eee5,1.2,0.55,0.35);

        esfera(g,0.018,lado*0.075,
            2.19,0.197,0x30251e);

        caja(g,0.075,0.012,0.012,
            lado*0.075,2.235,0.184,pelo);
    }

    esfera(g,0.046,0,2.13,0.205,
        piel,0.65,1.1,1);

    esfera(g,0.034,0,2.055,0.185,
        0x995d53,1.6,0.22,0.35);

    esfera(g,0.224,0,2.30,-0.035,
        pelo,0.91,0.58,0.95);

    if(datos.genero==="femenino") {

        esfera(g,0.13,0,2.16,-0.22,pelo);
    }

    if(datos.gorro!=="ninguno") {

        cilindro(g,0.22,0.22,0.12,
            0,2.40,0,0xf8f7f1);

        if(datos.gorro==="clasico") {

            cilindro(g,0.25,0.21,0.24,
                0,2.57,0,0xffffff);

            for(let i=0;i<9;i++) {

                const a=i*Math.PI*2/9;

                esfera(g,0.10,
                    Math.cos(a)*0.16,
                    2.69,
                    Math.sin(a)*0.16,
                    0xffffff);
            }

            esfera(g,0.20,0,2.70,0,
                0xffffff,1,0.4,1);

        } else {

            esfera(g,0.23,0,2.46,0,
                0xffffff,1,0.4,1);
        }
    }

    // Botones, cuello y delantal

    for(let i=0;i<4;i++) {

        for(const lado of [-1,1]) {

            esfera(g,0.018,
                lado*0.105,1.30+i*0.13,
                0.225,0x333333);
        }
    }

    caja(g,0.53,0.48,0.035,
        0,0.98,0.205,0x41464b);

    const brazos=[];
    const piernas=[];

    for(const lado of [-1,1]) {

        const brazo=new THREE.Group();

        brazo.position.set(
            lado*0.34*ancho,1.72,0
        );

        esfera(brazo,0.115,0,0,0,ropa);

        capsula(brazo,0.09,0.29,
            0,-0.19,0,ropa);

        const antebrazo=new THREE.Group();

        antebrazo.position.y=-0.39;

        capsula(antebrazo,0.073,0.24,
            0,-0.15,0,piel);

        esfera(antebrazo,0.077,0,-0.32,0,
            piel,0.85,1.1,0.65);

        brazo.add(antebrazo);

        g.add(brazo);

        brazos.push({brazo,antebrazo});

        const pierna=new THREE.Group();

        pierna.position.set(lado*0.15,0.94,0);

        capsula(pierna,0.115,0.29,
            0,-0.22,0,0x292d32);

        const pantorrilla=new THREE.Group();

        pantorrilla.position.y=-0.43;

        capsula(pantorrilla,0.09,0.27,
            0,-0.18,0,0x292d32);

        esfera(pantorrilla,0.13,0,-0.43,0.08,
            0x141414,0.8,0.48,1.5);

        pierna.add(pantorrilla);

        g.add(pierna);

        piernas.push({pierna,pantorrilla});
    }

    g.userData.brazos=brazos;
    g.userData.piernas=piernas;

    return g;
}

function animarChef(g,t,moviendo,trabajando,cargando) {

    g.userData.piernas.forEach((p,i)=>{

        const s=Math.sin(t*9+i*Math.PI);

        p.pierna.rotation.x=moviendo?s*0.40:0;

        p.pantorrilla.rotation.x=moviendo
            ?Math.max(0,-s)*0.50:0;
    });

    g.userData.brazos.forEach((b,i)=>{

        b.brazo.rotation.z=i===0?-0.07:0.07;

        if(cargando) {

            b.brazo.rotation.x=-0.75;
            b.antebrazo.rotation.x=-0.8;

        } else if(trabajando) {

            b.brazo.rotation.x=-0.7;
            b.antebrazo.rotation.x=
                -0.8+Math.sin(t*12+i)*0.35;

        } else {

            b.brazo.rotation.x=moviendo
                ?Math.sin(t*9+i*Math.PI)*-0.30:0;

            b.antebrazo.rotation.x=-0.12;
        }
    });
}

// ==========================================
// MODELOS DE COMIDA
// ==========================================

function comida(nombre) {

    const g=new THREE.Group();
    const a=alimentos[nombre];
    const c=a?.color || 0xe2c48c;

    if(a?.sector==="especias" ||
       a?.sector==="salsas") {

        cilindro(g,0.12,0.12,0.35,
            0,0.175,0,c);

        cilindro(g,0.10,0.10,0.08,
            0,0.39,0,0x303030);

        caja(g,0.18,0.15,0.025,
            0,0.18,0.115,0xf3eee2);

    } else if(a?.sector==="hierbas" ||
              nombre==="Lechuga" ||
              nombre==="Brócoli") {

        for(let i=0;i<18;i++) {

            const ang=i*2.4;

            const hoja=esfera(g,0.13,
                Math.cos(ang)*0.15,
                0.10+(i%4)*0.055,
                Math.sin(ang)*0.15,
                i%2?c:0x629a42,
                1.5,0.45,0.85);

            hoja.rotation.y=ang;
        }

    } else if(nombre==="Tomate") {

        esfera(g,0.24,0,0.22,0,c,1.1,0.9,1.1);

        for(let i=0;i<5;i++) {

            const a=i*1.26;

            esfera(g,0.09,
                Math.cos(a)*0.07,0.43,
                Math.sin(a)*0.07,
                0x31732d,1.3,0.15,0.6)
                .rotation.y=a;
        }

    } else if(nombre==="Zanahoria") {

        mesh(g,new THREE.ConeGeometry(0.13,0.65,24),
            c,0,0.14,0).rotation.z=Math.PI/2;

        esfera(g,0.12,0.33,0.16,0,
            0x428638,1.6,0.3,0.6);

    } else if(nombre==="Pan") {

        esfera(g,0.28,0,0.17,0,c,1.15,0.6,1);

        for(let i=0;i<12;i++) {

            esfera(g,0.015,
                Math.cos(i*2.4)*0.17,
                0.32,
                Math.sin(i*2.4)*0.15,
                0xf4dfb2,1.7,0.4,0.6);
        }

    } else if(nombre==="Queso") {

        mesh(g,
            new THREE.CylinderGeometry(0.26,0.26,0.14,3),
            c,0,0.08,0);

    } else if(nombre==="Masa") {

        cilindro(g,0.32,0.32,0.06,
            0,0.04,0,c);

    } else if(["Carne","Cerdo","Salmón",
               "Atún","Jamón","Tocino"].includes(nombre)) {

        esfera(g,0.30,0,0.10,0,c,1.2,0.30,0.75);

        for(let i=0;i<5;i++) {

            caja(g,0.02,0.012,0.32,
                i*0.10-0.2,0.18,0,
                0xf0c8ad).rotation.y=0.45;
        }

    } else if(nombre==="Pollo") {

        esfera(g,0.25,0,0.15,0,c,1.3,0.6,0.8);

        capsula(g,0.06,0.23,
            0.26,0.12,0,0xf1e4cf)
            .rotation.z=Math.PI/2;

    } else if(nombre==="Pasta") {

        for(let i=0;i<22;i++) {

            cilindro(g,0.022,0.022,0.45,
                Math.cos(i)*0.16,
                0.06+(i%4)*0.035,
                Math.sin(i)*0.16,c)
                .rotation.z=Math.PI/2;
        }

    } else if(nombre==="Arroz" ||
              nombre==="Quinoa") {

        for(let i=0;i<40;i++) {

            esfera(g,0.035,
                Math.cos(i*2.4)*0.20,
                0.05+(i%4)*0.035,
                Math.sin(i*2.4)*0.20,
                c,1.6,0.65,0.6);
        }

    } else if(nombre==="Champiñón") {

        cilindro(g,0.07,0.09,0.20,
            0,0.10,0,0xe8ddc7);

        esfera(g,0.20,0,0.24,0,c,1,0.55,1);

    } else if(nombre==="Palta") {

        esfera(g,0.25,0,0.22,0,
            0x456b2e,0.8,1.3,0.8);

        esfera(g,0.16,0,0.24,0.15,
            0xb6c968,0.9,1.2,0.5);

    } else {

        esfera(g,0.23,0,0.22,0,c,1,0.9,0.85);
    }

    return g;
}

// ==========================================
// ILUMINACIÓN Y ESCENARIO
// ==========================================

function luces(s) {

    s.add(new THREE.HemisphereLight(
        0xf5f6ff,0x77716a,2.1
    ));

    const l=new THREE.DirectionalLight(
        0xfff0d8,2.8
    );

    l.position.set(-12,25,10);

    l.castShadow=config.calidad!=="baja";

    l.shadow.mapSize.set(1024,1024);

    l.shadow.camera.left=-35;
    l.shadow.camera.right=35;
    l.shadow.camera.top=35;
    l.shadow.camera.bottom=-35;

    l.shadow.bias=-0.0004;

    s.add(l);
}

function sala() {

    escena.background=new THREE.Color(0x343b44);

    luces(escena);

    for(let x=-30;x<30;x+=4) {

        for(let z=-30;z<30;z+=4) {

            caja(escena,3.98,0.10,3.98,
                x+2,-0.06,z+2,
                ((x+z)/4)%2===0
                    ?0xb5b2aa:0xa6a49e);
        }
    }

    caja(escena,60,7,0.4,
        0,3.5,-30,0x3b4149);

    caja(escena,0.4,7,60,
        -30,3.5,0,0x40464d);

    caja(escena,0.4,7,60,
        30,3.5,0,0x40464d);

    for(let x=-24;x<=24;x+=8) {

        caja(escena,5.5,0.2,1,
            x,6,-27,0xe6e2d7);

        caja(escena,5,3.4,0.15,
            x,3,-29.7,0x7a6045);
    }

    cartel(
        fase==="compras"
            ?"CHEF ARENA | SUPERMERCADO"
            :"CHEF ARENA | COCINA PROFESIONAL",
        0,6,-28,escena,16
    );
}

function obstaculo(x,z,w,d) {
    obstaculos.push({x,z,w,d});
}

function libre(x,z) {

    if(Math.abs(x)>28.5 || Math.abs(z)>28.5) {
        return false;
    }

    return !obstaculos.some(o=>
        Math.abs(x-o.x)<o.w/2+0.35 &&
        Math.abs(z-o.z)<o.d/2+0.35
    );
}

// ==========================================
// SUPERMERCADO
// ==========================================

function mercado() {

    const sectores=[
        ["verduras","VERDURAS"],
        ["carnes","CARNICERÍA"],
        ["pescados","PESCADERÍA"],
        ["panaderia","PANADERÍA"],
        ["despensa","DESPENSA"],
        ["lacteos","LÁCTEOS"],
        ["especias","ESPECIAS"],
        ["hierbas","HIERBAS"],
        ["salsas","SALSAS Y ADEREZOS"]
    ];

    sectores.forEach(([id,titulo],i)=>{

        const x=-19+(i%3)*19;
        const z=-20+Math.floor(i/3)*17;

        const lista=Object.values(alimentos)
            .filter(a=>a.sector===id);

        const frio=["carnes","pescados","lacteos"]
            .includes(id);

        const ancho=15;

        caja(escena,ancho,1.15,3.4,
            x,0.575,z,
            frio?0xa4adb5:0x795a3c,
            frio?0.55:0);

        caja(escena,ancho+0.15,0.15,3.6,
            x,1.22,z,0xd2d1cc,0.25);

        obstaculo(x,z,ancho,3.6);

        if(frio) {

            caja(escena,ancho,2.2,0.12,
                x,2.2,z-1.6,0xb8cbd2,0.4);

            const vidrio=new THREE.Mesh(
                new THREE.BoxGeometry(ancho,0.65,0.06),
                new THREE.MeshPhysicalMaterial({
                    color:0xc6e5f0,
                    transparent:true,
                    opacity:0.22,
                    roughness:0.12
                })
            );

            vidrio.position.set(x,1.6,z+1.65);

            escena.add(vidrio);

        } else {

            for(const lado of [-1,1]) {

                caja(escena,0.12,2.6,0.12,
                    x+lado*7.4,1.3,z-1.5,0x44484c);
            }

            caja(escena,15,0.12,1.1,
                x,2.25,z-1.1,0x999a97);
        }

        cartel(titulo,x,3.7,z,escena,8);

        if(frio) {

            cartel("REFRIGERADO",
                x,2.9,z,escena,4);
        }

        lista.forEach((a,j)=>{

            const px=x+(j-(lista.length-1)/2)*1.4;

            caja(escena,1.25,0.08,1.1,
                px,1.33,z+0.3,0xddd7c8);

            for(let k=0;k<3;k++) {

                const g=comida(a.nombre);

                g.position.set(
                    px+(k-1)*0.32,
                    1.38,
                    z+0.3
                );

                escena.add(g);
            }

            cartel(a.nombre,
                px,1.9,z+1.8,escena,1.35);

            productos.push({
                nombre:a.nombre,
                x:px,z:z+2.35
            });
        });
    });
}

// ==========================================
// COCINA PROFESIONAL
// ==========================================

function meson(x,z,i) {

    caja(escena,4.8,1.15,2.6,
        x,0.575,z,0x7b848b,0.65);

    caja(escena,5,0.15,2.8,
        x,1.2,z,0xd0d4d6,0.7);

    for(let j=0;j<3;j++) {

        caja(escena,1.4,0.7,0.08,
            x+(j-1)*1.5,0.65,z+1.32,
            0x929ca4,0.6);

        caja(escena,0.65,0.07,0.12,
            x+(j-1)*1.5,0.90,z+1.42,
            0xc8cdd0,0.8);
    }

    // Tabla de cortar

    caja(escena,1.3,0.09,0.95,
        x+0.25,1.32,z,0xb68b56);

    // Cuchillo

    caja(escena,0.43,0.08,0.035,
        x+0.4,1.41,z-0.38,0xd4d9dc,0.8);

    caja(escena,0.18,0.08,0.06,
        x+0.72,1.41,z-0.38,0x292929);

    // Cocina de cuatro quemadores

    caja(escena,1.5,0.08,1.5,
        x-1.5,1.32,z,0x151719);

    for(let j=0;j<4;j++) {

        const px=x-1.85+(j%2)*0.7;
        const pz=z-0.35+Math.floor(j/2)*0.7;

        cilindro(escena,0.29,0.29,0.035,
            px,1.37,pz,0x55585c);

        cilindro(escena,0.28,0.25,0.10,
            px,1.44,pz,0x242628);

        caja(escena,0.35,0.055,0.07,
            px+0.36,1.48,pz,0x202020);
    }

    // Lavaplatos y grifería

    caja(escena,1.05,0.06,0.95,
        x+1.7,1.32,z,0x59646c,0.7);

    cilindro(escena,0.045,0.045,0.45,
        x+1.7,1.55,z-0.45,0xc4c9cd,0.8);

    caja(escena,0.07,0.07,0.4,
        x+1.7,1.77,z-0.28,0xc4c9cd,0.8);

    cartel(i===0?"TU ESTACIÓN":"CHEF "+(i+1),
        x,3.1,z,escena,3.6);

    obstaculo(x,z,5,2.8);
}

function cocina() {

    for(let i=0;i<receta.participantes;i++) {

        const x=-21+(i%4)*12;
        const z=-17+Math.floor(i/4)*10;

        meson(x,z,i);

        if(i===0) {

            estaciones.push({
                tipo:"cocina",
                nombre:"Tu estación",
                x,z:z+2.5,
                mesaZ:z
            });
        }
    }

    for(let i=0;i<4;i++) {

        const z=-20+i*6;

        caja(escena,3,3.5,4,
            25,1.75,z,0xa0a9b0,0.7);

        for(let j=0;j<2;j++) {

            caja(escena,0.1,1.15,3.3,
                23.45,0.85+j*1.45,z,0x24282e);

            caja(escena,0.12,0.12,2.7,
                23.35,1.35+j*1.45,z,
                0xd4d8dc,0.8);
        }

        obstaculo(25,z,3,4);

        estaciones.push({
            tipo:"horno",
            nombre:"Horno "+(i+1),
            x:22.5,z
        });
    }

    cartel("HORNOS",25,4.6,-10,escena,6);

    // Mesa del jurado

    caja(escena,13,1.2,3,
        0,0.6,25,0x443b33);

    caja(escena,13.2,0.14,3.2,
        0,1.27,25,0xa78a65);

    obstaculo(0,25,13.2,3.2);

    cartel("JURADO",0,3.7,25,escena,7);

    for(let i=0;i<3;i++) {

        const juez=crearChef({
            ...perfil,
            uniforme:"#24252a",
            gorro:"ninguno"
        });

        juez.position.set(-4+i*4,0,27.5);
        juez.rotation.y=Math.PI;

        escena.add(juez);
    }

    estaciones.push({
        tipo:"jurado",
        nombre:"Mesa del jurado",
        x:0,z:22.5
    });
}

// ==========================================
// PLATO Y EMPLATADO
// ==========================================

function crearPlato() {

    const g=new THREE.Group();

    cilindro(g,0.75,0.62,0.09,
        0,0.05,0,0xf7f7f2);

    const borde=mesh(g,
        new THREE.TorusGeometry(0.66,0.055,12,48),
        0xffffff,0,0.11,0
    );

    borde.rotation.x=Math.PI/2;

    return g;
}

function prepararPlato() {

    plato=crearPlato();

    plato.position.set(-20.65,1.36,-16.4);

    escena.add(plato);
}

function agregarAlPlato(nombre) {

    if(!jugando || llevando || entregado) return;

    if(emplatados.includes(nombre)) return;

    const estacion=estaciones.find(
        e=>e.tipo==="cocina"
    );

    if(distancia(estacion)>3) {

        notificar("Debes estar junto a tu mesón.");

        return;
    }

    if(!["Listo","Sobrecocido","Quemado"]
        .includes(inventario[nombre])) return;

    const g=comida(nombre);

    const condimento=[
        "especias","hierbas","salsas"
    ].includes(alimentos[nombre].sector);

    if(condimento) {

        eliminar(g);

        for(let i=0;i<14;i++) {

            const ang=i*2.4+emplatados.length;

            esfera(plato,0.025,
                Math.cos(ang)*0.4,
                0.15+Math.random()*0.2,
                Math.sin(ang)*0.4,
                alimentos[nombre].color,
                1.5,0.45,1);
        }

    } else {

        const i=emplatados.length;

        const hamburguesa=receta.nombre.includes(
            "Hamburguesa"
        );

        if(hamburguesa) {

            g.scale.set(1.25,0.65,1.25);

            g.position.set(
                0,0.12+i*0.105,0
            );

        } else {

            const ang=i*2.4;

            g.scale.setScalar(0.85);

            g.position.set(
                Math.cos(ang)*0.32,
                0.12+Math.floor(i/8)*0.10,
                Math.sin(ang)*0.32
            );
        }

        if(inventario[nombre]==="Quemado") {

            g.traverse(o=>{

                if(o.isMesh) {
                    o.material.color.set(0x211912);
                }
            });
        }

        plato.add(g);
    }

    emplatados.push(nombre);

    notificar(nombre+" añadido al plato.");

    actualizarInventario();
    mostrarAcciones(estacion);

    sonido(850);
}

function tomarPlato() {

    const e=estaciones.find(
        s=>s.tipo==="cocina"
    );

    if(distancia(e)>3 || llevando ||
       entregado || !emplatados.length) return;

    jugador.add(plato);

    plato.position.set(0,1.2,0.65);

    plato.rotation.set(0,0,0);

    llevando=true;

    $("panel-acciones").hidden=true;

    notificar("Lleva el plato hasta los jueces.");
}

function dejarPlato() {

    const e=estaciones.find(
        s=>s.tipo==="cocina"
    );

    if(!llevando || distancia(e)>3) return;

    escena.add(plato);

    plato.position.set(-20.65,1.36,-16.4);

    plato.rotation.set(0,0,0);

    llevando=false;

    mostrarAcciones(e);
}

function entregar() {

    const e=estaciones.find(
        s=>s.tipo==="jurado"
    );

    if(!jugando || fase!=="cocina") return;

    if(!llevando) {

        notificar("Primero debes tomar tu plato.");

        return;
    }

    if(distancia(e)>3.5) {

        notificar("Acércate a la mesa del jurado.");

        return;
    }

    escena.add(plato);

    plato.position.set(0,1.37,24.4);

    plato.rotation.set(0,0,0);

    llevando=false;
    entregado=true;

    tiempoEntrega=Math.max(
        0,(finFase-Date.now())/1000
    );

    notificar("Plato entregado. El jurado está evaluando.");

    sonido(1000);

    setTimeout(()=>{

        if(jugando) finalizar();

    },1800);
}

window.entregarPlato=entregar;

// ==========================================
// CONSTRUIR FASE
// ==========================================

function construir() {

    if(escena) {

        [...escena.children].forEach(eliminar);
    }

    visuales.clear();

    escena=new THREE.Scene();

    productos=[];
    estaciones=[];
    obstaculos=[];
    rivales=[];

    sala();

    if(fase==="compras") mercado();
    else cocina();

    jugador=crearChef(perfil);

    jugador.position.set(
        fase==="compras"?0:-21,
        0,
        fase==="compras"?24:-14.5
    );

    jugador.rotation.y=Math.PI;

    escena.add(jugador);

    for(let i=1;i<receta.participantes;i++) {

        const chef=crearChef({
            ...perfil,
            uniforme:[
                "#ffffff","#254b83",
                "#a62e35","#303030"
            ][i%4]
        });

        chef.position.set(
            fase==="compras"
                ?-24+(i%8)*6
                :-21+(i%4)*12,
            0,
            fase==="compras"
                ?23+Math.floor(i/8)*3
                :-14.5+Math.floor(i/4)*10
        );

        chef.rotation.y=Math.PI;

        escena.add(chef);

        rivales.push({
            chef,
            nombre:"Chef "+(i+1),
            recogidos:0,
            progreso:0,
            objetivo:null,
            espera:0,
            habilidad:0.65+
                Math.random()*0.25+
                receta.categoria*0.015
        });
    }

    if(fase==="cocina") prepararPlato();

    camara.position.set(
        jugador.position.x,7.5,
        jugador.position.z+10
    );
}

// ==========================================
// INTERFAZ
// ==========================================

function formato(t) {

    t=Math.max(0,Math.ceil(t));

    return String(Math.floor(t/60)).padStart(2,"0")
        +":"+String(t%60).padStart(2,"0");
}

function notificar(texto) {

    $("notificacion").textContent=texto;
    $("notificacion").hidden=false;

    clearTimeout(aviso);

    aviso=setTimeout(()=>{

        $("notificacion").hidden=true;

    },2500);
}

function actualizarInventario() {

    $("receta").textContent=receta.nombre;

    $("lista-receta").replaceChildren();

    receta.ingredientes.forEach(n=>{

        const li=document.createElement("li");

        li.textContent=alimentos[n].icono+" "+n;

        if(inventario[n]) {
            li.classList.add("recogido");
        }

        $("lista-receta").append(li);
    });

    $("pasos-receta").replaceChildren();

    [
        "Recoge los ingredientes indicados.",
        "Prepara los ingredientes frescos.",
        "Cocina las proteínas y guarniciones.",
        "Añade especias, hierbas y salsas.",
        "Emplata los ingredientes preparados.",
        "Transporta el plato hasta el jurado."
    ].forEach(t=>{

        const li=document.createElement("li");

        li.textContent=t;

        $("pasos-receta").append(li);
    });

    const cantidad=receta.ingredientes.filter(
        n=>inventario[n]
    ).length;

    $("progreso-receta").textContent=
        cantidad+"/"+receta.ingredientes.length+
        " ingredientes recogidos";

    $("fin-compras").hidden=
        fase!=="compras" ||
        cantidad!==receta.ingredientes.length;

    $("ingredientes").replaceChildren();

    Object.entries(inventario).forEach(([n,e])=>{

        const div=document.createElement("div");

        div.className="ingrediente";

        div.textContent=
            alimentos[n].icono+" "+n+" · "+
            (emplatados.includes(n)?"Emplatado":e);

        if(e==="Listo") {
            div.classList.add("preparado");
        }

        if(e==="Quemado") {
            div.classList.add("quemado");
        }

        $("ingredientes").append(div);
    });

    if($("estado-plato")) {

        $("estado-plato").textContent=
            emplatados.length+"/"+
            receta.ingredientes.length+
            " ingredientes en el plato";
    }
}

function distancia(o) {

    return Math.hypot(
        jugador.position.x-o.x,
        jugador.position.z-o.z
    );
}

function cercano(lista,max=3) {

    return lista.filter(o=>distancia(o)<=max)
        .sort((a,b)=>distancia(a)-distancia(b))[0];
}

function boton(texto,fn) {

    const b=document.createElement("button");

    b.textContent=texto;
    b.onclick=fn;

    $("acciones-disponibles").append(b);
}

function mostrarAcciones(e) {

    if(!jugando || accion || entregado) return;

    panelEstacion=e;

    $("panel-acciones").hidden=false;

    $("titulo-acciones").textContent=e.nombre;

    $("acciones-disponibles").replaceChildren();

    if(llevando) {

        if(e.tipo==="cocina") {
            boton("Dejar plato en mesón",dejarPlato);
        }

        return;
    }

    Object.entries(inventario).forEach(([n,estado])=>{

        const a=alimentos[n];

        if(estado==="Sin preparar" ||
           estado==="Crudo") {

            if(a.tiempo && a.lugar===e.tipo) {

                boton(
                    (e.tipo==="horno"
                        ?"Hornear ":"Cocinar ")+n,
                    ()=>iniciarCoccion(n,e)
                );

            } else if(!a.tiempo && e.tipo==="cocina") {

                const condimento=[
                    "especias","hierbas","salsas"
                ].includes(a.sector);

                boton(
                    (condimento
                        ?"Preparar porción de "
                        :"Preparar ")+n,
                    ()=>preparar(n,e)
                );
            }
        }

        if(e.tipo==="cocina" &&
           ["Listo","Sobrecocido","Quemado"].includes(estado)
           && !emplatados.includes(n)) {

            boton("Emplatar "+n,
                ()=>agregarAlPlato(n));
        }
    });

    if(e.tipo==="cocina" && emplatados.length) {

        boton("Tomar plato y llevar al jurado",tomarPlato);
    }

    if(!$("acciones-disponibles").children.length) {

        $("acciones-disponibles").textContent=
            "No hay acciones disponibles.";
    }
}

function interactuar() {

    if(!jugando || accion || entregado) return;

    if(fase==="compras") {

        const p=cercano(productos,2.8);

        if(!p) {

            notificar("Acércate a un producto.");

            return;
        }

        if(inventario[p.nombre]) {

            notificar("Ya tienes "+p.nombre);

            return;
        }

        inventario[p.nombre]="Sin preparar";

        actualizarInventario();

        notificar("Recogiste "+p.nombre);

        sonido();

    } else {

        const e=cercano(estaciones,3.5);

        if(!e) return;

        if(e.tipo==="jurado") entregar();
        else mostrarAcciones(e);
    }
}

// ==========================================
// PREPARACIÓN Y UTENSILIOS
// ==========================================

function mirar(e) {

    const x=e.tipo==="horno"?e.x+2:e.x;
    const z=e.tipo==="horno"?e.z:e.mesaZ;

    jugador.rotation.y=Math.atan2(
        x-jugador.position.x,
        z-jugador.position.z
    );
}

function preparar(n,e) {

    if(accion || distancia(e)>3 ||
       inventario[n]!=="Sin preparar") return;

    mirar(e);

    const g=comida(n);

    g.position.set(e.x+0.25,1.38,e.mesaZ);

    escena.add(g);

    const cuchillo=new THREE.Group();

    caja(cuchillo,0.42,0.08,0.035,
        0.15,0,0,0xd4d9dc,0.8);

    caja(cuchillo,0.20,0.09,0.065,
        -0.16,0,0,0x222222);

    const condimento=[
        "especias","hierbas","salsas"
    ].includes(alimentos[n].sector);

    if(!condimento) {

        jugador.userData.brazos[1]
            .antebrazo.add(cuchillo);

        cuchillo.position.set(0,-0.32,0.1);
    }

    accion={
        nombre:n,
        fin:Date.now()+(condimento?1500:3500),
        grupo:g,
        cuchillo,
        estacion:e
    };

    $("panel-acciones").hidden=true;

    notificar("Preparando "+n+"...");
}

function terminarPreparacion() {

    if(!accion) return;

    inventario[accion.nombre]="Listo";

    eliminar(accion.grupo);
    eliminar(accion.cuchillo);

    const e=accion.estacion;

    accion=null;

    actualizarInventario();
    mostrarAcciones(e);

    sonido(750);
}

// ==========================================
// COCCIÓN
// ==========================================

function iniciarCoccion(n,e) {

    if(accion || distancia(e)>3 ||
       cocciones[n]) return;

    if(!["Sin preparar","Crudo"].includes(
        inventario[n]
    )) return;

    const a=alimentos[n];

    if(a.lugar!==e.tipo) return;

    const ocupados=Object.values(cocciones)
        .filter(c=>c.estacion===e);

    const capacidad=e.tipo==="horno"?1:4;

    if(ocupados.length>=capacidad) {

        notificar("Estación ocupada.");

        return;
    }

    const ranura=Array.from(
        {length:capacidad},(_,i)=>i
    ).find(i=>!ocupados.some(c=>c.ranura===i));

    const margen=Math.max(
        5,12-receta.categoria
    );

    cocciones[n]={
        nombre:n,
        inicio:Date.now(),
        tiempo:a.tiempo,
        margen,
        quemado:a.tiempo+margen+10,
        estacion:e,
        ranura,
        avisado:false
    };

    inventario[n]="Cocinando";

    mirar(e);

    actualizarInventario();
    mostrarAcciones(e);

    notificar(n+" en cocción.");
}

function estado(c) {

    const t=(Date.now()-c.inicio)/1000;

    if(t<c.tiempo) return "Cocinando";
    if(t<c.tiempo+c.margen) return "Listo";
    if(t<c.quemado) return "Sobrecocido";

    return "Quemado";
}

function restante(c) {

    const t=(Date.now()-c.inicio)/1000;

    if(t<c.tiempo) return c.tiempo-t;

    if(t<c.tiempo+c.margen) {
        return c.tiempo+c.margen-t;
    }

    return Math.max(0,c.quemado-t);
}

function retirar(n) {

    const c=cocciones[n];

    if(!c || distancia(c.estacion)>3.5) {

        notificar("Acércate a la estación de cocción.");

        return;
    }

    inventario[n]=estado(c)==="Cocinando"
        ?"Crudo":estado(c);

    delete cocciones[n];

    actualizarInventario();
    actualizarCocciones();

    notificar(n+" · "+inventario[n]);

    sonido(inventario[n]==="Listo"?900:250);
}

function actualizarCocciones() {

    const lista=$("temporizadores-coccion");

    $("panel-coccion").hidden=
        !Object.keys(cocciones).length;

    [...lista.children].forEach(div=>{

        if(!cocciones[div.dataset.nombre]) {
            div.remove();
        }
    });

    Object.entries(cocciones).forEach(([n,c])=>{

        let div=[...lista.children].find(
            d=>d.dataset.nombre===n
        );

        if(!div) {

            div=document.createElement("div");

            div.dataset.nombre=n;

            div.innerHTML=`
                <h3></h3>
                <p class="estado"></p>
                <strong class="tiempo-coccion"></strong>
                <p class="lugar"></p>
                <button>RETIRAR</button>
            `;

            div.querySelector("h3").textContent=n;

            div.querySelector(".lugar").textContent=
                c.estacion.nombre;

            div.querySelector("button").onclick=
                ()=>retirar(n);

            lista.append(div);
        }

        const e=estado(c);

        div.className="tarjeta-coccion";

        if(e==="Listo") {

            div.classList.add("lista");

            if(!c.avisado) {

                c.avisado=true;

                notificar("¡"+n+" listo para retirar!");

                sonido(1000);
            }
        }

        if(e==="Quemado") {
            div.classList.add("quemada");
        }

        div.querySelector(".estado").textContent=e;

        div.querySelector(".tiempo-coccion").textContent=
            formato(restante(c));
    });
}

// ==========================================
// COMIDA VISIBLE, VAPOR Y TEMPORIZADORES
// ==========================================

function crearVisual(n,c) {

    const g=new THREE.Group();

    const alimento=comida(n);

    alimento.scale.setScalar(0.85);

    g.add(alimento);

    const e=c.estacion;

    g.position.set(
        e.tipo==="horno"
            ?e.x+0.6
            :e.x-1.85+(c.ranura%2)*0.7,
        e.tipo==="horno"?1.1:1.49,
        e.tipo==="horno"
            ?e.z
            :e.mesaZ-0.35+
                Math.floor(c.ranura/2)*0.7
    );

    escena.add(g);

    const colores=[];

    alimento.traverse(o=>{

        if(o.isMesh) {

            colores.push({
                o,
                original:o.material.color.clone()
            });
        }
    });

    const vapor=[];

    for(let i=0;i<12;i++) {

        const p=new THREE.Mesh(
            new THREE.SphereGeometry(0.065,8,8),
            new THREE.MeshBasicMaterial({
                color:0xffffff,
                transparent:true,
                opacity:0.2,
                depthWrite:false
            })
        );

        p.position.set(
            Math.random()*0.3-0.15,
            Math.random()*1.2,
            Math.random()*0.3-0.15
        );

        g.add(p);
        vapor.push(p);
    }

    const canvas=document.createElement("canvas");

    canvas.width=512;
    canvas.height=192;

    const textura=new THREE.CanvasTexture(canvas);

    const sprite=new THREE.Sprite(
        new THREE.SpriteMaterial({
            map:textura,
            depthTest:false
        })
    );

    sprite.scale.set(2.1,0.79,1);

    sprite.position.set(
        e.tipo==="horno"
            ?e.x
            :e.x+(c.ranura%2===0?-1.1:1.1),
        3.6+Math.floor(c.ranura/2)*0.85,
        e.tipo==="horno"?e.z:e.mesaZ
    );

    escena.add(sprite);

    const v={
        g,colores,vapor,canvas,textura,sprite,
        texto:""
    };

    visuales.set(n,v);

    return v;
}

function actualizarVisuales(dt) {

    for(const [n,v] of visuales) {

        if(!cocciones[n]) {

            eliminar(v.g);
            eliminar(v.sprite);

            visuales.delete(n);
        }
    }

    Object.entries(cocciones).forEach(([n,c])=>{

        const v=visuales.get(n)||crearVisual(n,c);

        const e=estado(c);

        const progreso=Math.min(
            1,(Date.now()-c.inicio)/1000/c.tiempo
        );

        v.colores.forEach(({o,original})=>{

            const color=original.clone();

            if(e==="Quemado") {

                color.set(0x211912);

            } else {

                color.lerp(
                    new THREE.Color(
                        e==="Sobrecocido"
                            ?0x59321d:0xb17a39
                    ),
                    e==="Sobrecocido"?0.8:progreso*0.4
                );
            }

            o.material.color.copy(color);
        });

        v.vapor.forEach(p=>{

            p.position.y+=dt*0.9;

            if(p.position.y>1.4) {
                p.position.y=0.1;
            }

            const humo=[
                "Quemado","Sobrecocido"
            ].includes(e);

            p.material.color.set(
                humo?0x444444:0xffffff
            );

            p.material.opacity=
                (1-p.position.y/1.4)*
                (humo?0.6:0.25);

            p.scale.setScalar(1+p.position.y);
        });

        const tiempo=formato(restante(c));

        const texto=n+e+tiempo;

        if(v.texto!==texto) {

            v.texto=texto;

            const ctx=v.canvas.getContext("2d");

            const color=e==="Listo"
                ?"#68d69a"
                :e==="Quemado"
                    ?"#ff5555"
                    :"#efb65d";

            ctx.fillStyle="#15191e";
            ctx.fillRect(0,0,512,192);

            ctx.strokeStyle=color;
            ctx.lineWidth=8;
            ctx.strokeRect(4,4,504,184);

            ctx.textAlign="center";
            ctx.fillStyle="#fff";
            ctx.font="bold 34px Arial";
            ctx.fillText(n,256,43);

            ctx.fillStyle=color;
            ctx.font="bold 28px Arial";
            ctx.fillText(e.toUpperCase(),256,86);

            ctx.font="bold 58px Arial";
            ctx.fillText(tiempo,256,155);

            v.textura.needsUpdate=true;
        }
    });
}

// ==========================================
// COMPETIDORES AUTÓNOMOS
// ==========================================

function actualizarRivales(dt,t) {

    rivales.forEach((r,i)=>{

        if(fase==="compras") {

            if(r.espera>0) {

                r.espera-=dt;

                animarChef(r.chef,t,false,true,false);

                return;
            }

            if(!r.objetivo) {

                r.objetivo=productos.find(p=>
                    p.nombre===receta.ingredientes[
                        r.recogidos%receta.ingredientes.length
                    ]
                );
            }

            if(!r.objetivo) return;

            const dx=r.objetivo.x-r.chef.position.x;
            const dz=r.objetivo.z-r.chef.position.z;

            const d=Math.hypot(dx,dz);

            if(d<1.8) {

                r.recogidos++;
                r.objetivo=null;
                r.espera=1.5;

                return;
            }

            const velocidad=2.8+r.habilidad;

            const x=r.chef.position.x+
                dx/d*velocidad*dt;

            const z=r.chef.position.z+
                dz/d*velocidad*dt;

            if(libre(x,r.chef.position.z)) {
                r.chef.position.x=x;
            }

            if(libre(r.chef.position.x,z)) {
                r.chef.position.z=z;
            }

            r.chef.rotation.y=Math.atan2(dx,dz);

            animarChef(r.chef,t+i,true,false,false);

        } else {

            r.progreso=Math.min(
                1,r.progreso+dt*r.habilidad/230
            );

            animarChef(
                r.chef,t+i,false,r.progreso<1,false
            );
        }
    });
}

// ==========================================
// TEMPORIZADOR GENERAL
// ==========================================

function comenzarCocina() {

    if(fase!=="compras" || !jugando) return;

    fase="cocina";

    $("fase").textContent="Preparación y cocción";

    $("fin-compras").hidden=true;
    $("entregar-plato").hidden=false;

    construir();

    finFase=Date.now()+300000;

    actualizarInventario();

    notificar("¡A cocinar! Tienes cinco minutos.");

    sonido(900);
}

window.finCompras=()=>{

    if(receta.ingredientes.every(n=>inventario[n])) {

        comenzarCocina();
    }
};

function actualizarTiempo() {

    if(!jugando) return;

    const t=Math.max(
        0,(finFase-Date.now())/1000
    );

    $("temporizador").textContent=formato(t);

    $("temporizador").classList.toggle(
        "urgente",t<=15
    );

    actualizarCocciones();

    if(t<=0) {

        if(fase==="compras") comenzarCocina();
        else finalizar();
    }
}

// ==========================================
// MOVIMIENTO
// ==========================================

function animar() {

    if(!jugando) return;

    frame=requestAnimationFrame(animar);

    const dt=Math.min(reloj.getDelta(),0.05);
    const t=performance.now()/1000;

    if(accion && Date.now()>=accion.fin) {

        terminarPreparacion();
    }

    let dx=0,dz=0;

    if(teclas.w||teclas.arrowup) dz-=1;
    if(teclas.s||teclas.arrowdown) dz+=1;
    if(teclas.a||teclas.arrowleft) dx-=1;
    if(teclas.d||teclas.arrowright) dx+=1;

    const moviendo=!accion && !entregado &&
        (dx!==0 || dz!==0);

    if(moviendo) {

        const l=Math.hypot(dx,dz);

        dx/=l;
        dz/=l;

        const velocidad=llevando?6:9;

        const x=jugador.position.x+dx*velocidad*dt;
        const z=jugador.position.z+dz*velocidad*dt;

        if(libre(x,jugador.position.z)) {

            jugador.position.x=x;
        }

        if(libre(jugador.position.x,z)) {

            jugador.position.z=z;
        }

        jugador.rotation.y=Math.atan2(dx,dz);

        $("panel-acciones").hidden=true;
    }

    animarChef(
        jugador,t,moviendo,!!accion,llevando
    );

    actualizarRivales(dt,t);

    actualizarVisuales(dt);

    camara.position.lerp(
        new THREE.Vector3(
            jugador.position.x,
            7.5,
            jugador.position.z+10
        ),0.09
    );

    camara.lookAt(
        jugador.position.x,
        1.1,
        jugador.position.z-2
    );

    const cerca=cercano(
        fase==="compras"?productos:estaciones,3.5
    );

    $("ayuda-interaccion").textContent=cerca
        ?"E · "+cerca.nombre
        :llevando
            ?"Lleva el plato al jurado"
            :"WASD para caminar · E para interactuar";

    render.render(escena,camara);
}

// ==========================================
// EVALUACIÓN DEL JURADO
// ==========================================

function finalizar() {

    if(!jugando) return;

    jugando=false;

    clearInterval(intervalo);
    cancelAnimationFrame(frame);

    const total=receta.ingredientes.length;

    const recogidos=receta.ingredientes.filter(
        n=>inventario[n]
    ).length;

    const valores={
        Listo:1,
        Sobrecocido:0.5,
        Quemado:0,
        Crudo:0
    };

    const cocinables=receta.ingredientes.filter(
        n=>alimentos[n].tiempo
    );

    const preparables=receta.ingredientes.filter(
        n=>!alimentos[n].tiempo &&
        !["especias","salsas","hierbas"]
            .includes(alimentos[n].sector)
    );

    const condimentos=receta.ingredientes.filter(
        n=>["especias","salsas","hierbas"]
            .includes(alimentos[n].sector)
    );

    function calidad(lista) {

        if(!lista.length) return 1;

        return lista.reduce((s,n)=>
            s+(valores[inventario[n]]||0),0
        )/lista.length;
    }

    const puntosIngredientes=20*recogidos/total;

    const puntosCoccion=25*calidad(cocinables);

    const puntosTecnica=20*calidad(preparables);

    const puntosSazon=15*(
        condimentos.length
            ?condimentos.filter(
                n=>emplatados.includes(n)
            ).length/condimentos.length
            :1
    );

    const puntosPresentacion=15*
        receta.ingredientes.filter(
            n=>emplatados.includes(n)
        ).length/total;

    const puntosTiempo=entregado
        ?3+2*tiempoEntrega/300:0;

    const extras=Object.keys(inventario).filter(
        n=>!receta.ingredientes.includes(n)
    ).length;

    let nota=Math.round(
        puntosIngredientes+
        puntosCoccion+
        puntosTecnica+
        puntosSazon+
        puntosPresentacion+
        puntosTiempo-extras*2
    );

    if(!entregado) nota=Math.min(nota,59);

    nota=Math.max(0,Math.min(100,nota));

    const aprobado=nota>=70 && entregado;

    const premio=nota*2+(aprobado?50:0);

    monedas+=premio;

    guardar("chefMonedas03",monedas);

    if(aprobado) {

        desbloqueado=Math.max(
            desbloqueado,Math.min(90,nivelActual+1)
        );

        guardar("chefNivel05",desbloqueado);
    }

    const clasificacion=rivales.map(r=>({

        nombre:r.nombre,

        nota:Math.round(
            35+r.progreso*35+
            r.habilidad*20
        )
    }));

    clasificacion.push({
        nombre:perfil.nombre,
        nota
    });

    clasificacion.sort((a,b)=>b.nota-a.nota);

    $("pantalla-juego").hidden=true;

    $("pantalla-resultados").hidden=false;

    $("resultado-plato").textContent=receta.nombre;

    $("resultado-puntuacion").textContent=
        nota+"/100";

    $("evaluacion-jurado").textContent=[
        "Ingredientes: "+
            Math.round(puntosIngredientes)+"/20",
        "Cocción: "+
            Math.round(puntosCoccion)+"/25",
        "Técnica: "+
            Math.round(puntosTecnica)+"/20",
        "Sazón: "+
            Math.round(puntosSazon)+"/15",
        "Presentación: "+
            Math.round(puntosPresentacion)+"/15",
        "Tiempo: "+
            Math.round(puntosTiempo)+"/5",
        aprobado
            ?"¡Nivel superado!"
            :"No has superado este nivel."
    ].join("\n");

    $("clasificacion").textContent=
        clasificacion.map((c,i)=>
            (i+1)+". "+c.nombre+" — "+c.nota
        ).join("\n");

    $("recompensa").textContent=
        "Monedas obtenidas: "+premio;

    $("siguiente-nivel").hidden=
        !aprobado || nivelActual===90;

    render.dispose();
}

window.avanzarNivel=()=>{

    location.href="jugar.html?nivel="+
        Math.min(90,nivelActual+1);
};

// ==========================================
// CONTROLES
// ==========================================

function controles() {

    window.addEventListener("keydown",e=>{

        if($("dialogo-salida").open) return;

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

    Object.entries(mapa).forEach(([id,k])=>{

        const b=$(id);

        b.addEventListener("pointerdown",e=>{

            e.preventDefault();

            b.setPointerCapture(e.pointerId);

            teclas[k]=true;
        });

        ["pointerup","pointercancel","lostpointercapture"]
            .forEach(ev=>{

                b.addEventListener(ev,()=>{

                    teclas[k]=false;
                });
            });
    });

    $("interactuar").onclick=interactuar;
}

window.solicitarSalida=()=>{

    teclas={};

    $("dialogo-salida").showModal();
};

window.cancelarSalida=()=>{

    $("dialogo-salida").close();
};

window.confirmarSalida=()=>{

    location.href="index.html";
};

// ==========================================
// PANTALLA DE 90 NIVELES
// ==========================================

function mostrarNiveles() {

    $("pantalla-niveles").hidden=false;

    document.querySelectorAll(".saldo").forEach(e=>{

        e.textContent=monedas;
    });

    const contenedor=$("lista-niveles");

    contenedor.replaceChildren();

    categorias.forEach((nombre,i)=>{

        const grupo=document.createElement("section");

        grupo.className="categoria-profesional";

        const h=document.createElement("h2");

        h.textContent=nombre;

        const p=document.createElement("p");

        p.textContent=
            participantes[i]+" participantes · 15 niveles";

        const lista=document.createElement("div");

        lista.className="subniveles";

        for(let j=1;j<=15;j++) {

            const n=i*15+j;

            const b=document.createElement("button");

            b.disabled=n>desbloqueado;

            b.textContent=b.disabled
                ?"🔒 "+j
                :n<desbloqueado
                    ?"✓ "+j
                    :"Nivel "+j;

            b.title=niveles[n-1].nombre;

            if(n<desbloqueado) {

                b.classList.add("superado");
            }

            b.onclick=()=>{

                location.href="jugar.html?nivel="+n;
            };

            lista.append(b);
        }

        grupo.append(h,p,lista);

        contenedor.append(grupo);
    });
}

// ==========================================
// INICIAR COMPETENCIA
// ==========================================

function iniciarJuego() {

    $("pantalla-juego").hidden=false;

    $("nivel").textContent=
        categorias[receta.categoria]+
        " · "+receta.subnivel+"/15";

    $("participantes").textContent=
        receta.participantes+" participantes";

    $("fase").textContent="Selección de ingredientes";

    const panel=document.createElement("section");

    panel.id="panel-emplatado";

    panel.innerHTML=`
        <h3>Mi plato</h3>
        <p id="estado-plato">0 ingredientes</p>
        <p>Prepara los ingredientes y utiliza
        las acciones de emplatado junto a tu mesón.</p>
    `;

    $("inventario").after(panel);

    const c=$("escenario-3d");

    render=new THREE.WebGLRenderer({
        antialias:config.calidad!=="baja"
    });

    render.setPixelRatio(Math.min(
        devicePixelRatio,1.5
    ));

    render.setSize(c.clientWidth,c.clientHeight);

    render.shadowMap.enabled=config.calidad!=="baja";

    render.shadowMap.type=THREE.PCFSoftShadowMap;

    render.toneMapping=THREE.ACESFilmicToneMapping;

    c.replaceChildren(render.domElement);

    camara=new THREE.PerspectiveCamera(
        48,c.clientWidth/c.clientHeight,0.1,180
    );

    construir();

    controles();

    jugando=true;

    reloj=new THREE.Clock();

    finFase=Date.now()+60000;

    actualizarInventario();

    intervalo=setInterval(actualizarTiempo,200);

    actualizarTiempo();

    animar();

    notificar("¡Tienes un minuto para comprar!");

    window.addEventListener("resize",()=>{

        if(!jugando) return;

        camara.aspect=c.clientWidth/c.clientHeight;

        camara.updateProjectionMatrix();

        render.setSize(c.clientWidth,c.clientHeight);
    });
}

// ==========================================
// INICIO Y COMPATIBILIDAD
// ==========================================

try {

    if(pagina==="jugar") {

        iniciarJuego();

    } else if(pagina==="niveles") {

        mostrarNiveles();

    } else {

        await import("./arena-v03.js?v=4");
    }

} catch(error) {

    console.error(error);

    const mensaje=document.createElement("div");

    mensaje.style.cssText=
        "padding:25px;color:white;background:#622";

    mensaje.textContent=
        "Error al iniciar Chef Arena 0.5: "+
        error.message;

    document.body.prepend(mensaje);

    const volver=document.createElement("a");

    volver.href="index.html";
    volver.textContent="Volver al menú";

    mensaje.append(
        document.createElement("br"),volver
    );
}
