
// ==========================================
// MEJORA 0.4 - TEMPORIZADORES FLOTANTES
// ==========================================

const indicadoresCoccion = new Map();

function actualizarIndicadores3D() {

    if (!jugando || fase !== "cocina") return;

    for (const [nombre, indicador] of indicadoresCoccion) {

        if (!cocciones[nombre]) {

            escena.remove(indicador.sprite);
            indicador.textura.dispose();
            indicador.sprite.material.dispose();

            indicadoresCoccion.delete(nombre);
        }
    }

    Object.entries(cocciones).forEach(([nombre, c], i) => {

        if (!indicadoresCoccion.has(nombre)) {

            const lienzo = document.createElement("canvas");

            lienzo.width = 512;
            lienzo.height = 192;

            const textura = new THREE.CanvasTexture(lienzo);

            textura.colorSpace = THREE.SRGBColorSpace;

            const sprite = new THREE.Sprite(
                new THREE.SpriteMaterial({
                    map: textura,
                    transparent: true,
                    depthTest: false
                })
            );

            sprite.scale.set(2.8, 1.05, 1);

            escena.add(sprite);

            indicadoresCoccion.set(nombre, {
                sprite,
                textura,
                lienzo
            });
        }

        const indicador = indicadoresCoccion.get(nombre);

        const ctx = indicador.lienzo.getContext("2d");

        const transcurrido =
            (Date.now() - c.inicio) / 1000;

        const estado = estadoCoccion(c);

        let color = "#efb65d";
        let restante = c.coccion - transcurrido;

        if (estado === "Listo") {

            color = "#68d69a";

            restante =
                c.coccion + c.margen - transcurrido;

        } else if (estado === "Sobrecocido") {

            color = "#ff8c42";

            restante = c.quemado - transcurrido;

        } else if (estado === "Quemado") {

            color = "#ff5555";
            restante = 0;
        }

        ctx.clearRect(0, 0, 512, 192);

        ctx.fillStyle = "#15171fee";
        ctx.fillRect(0, 0, 512, 192);

        ctx.strokeStyle = color;
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, 504, 184);

        ctx.textAlign = "center";

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 34px Arial";
        ctx.fillText(nombre, 256, 42);

        ctx.fillStyle = color;
        ctx.font = "bold 30px Arial";
        ctx.fillText(estado.toUpperCase(), 256, 86);

        ctx.font = "bold 58px Arial";
        ctx.fillText(formato(restante), 256, 155);

        const posicion = c.estacion;

        const grupo = Object.values(cocciones)
            .filter(item => item.estacion === posicion);

        const indice = grupo.indexOf(c);

        indicador.sprite.position.set(
            posicion.x + (indice - (grupo.length - 1) / 2) * 3,
            4.1,
            posicion.tipo === "horno"
                ? posicion.z
                : posicion.z - 2.5
        );

        indicador.textura.needsUpdate = true;
    });
}

if (pagina === "jugar") {

    setInterval(actualizarIndicadores3D, 200);
}
