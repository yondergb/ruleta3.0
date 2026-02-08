document.addEventListener('DOMContentLoaded', () => {
    const wheelContainer = document.getElementById('wheelContainer');
    const wheelCanvas = document.getElementById('wheelCanvas');
    const spinBtn = document.getElementById('spinBtn');
    const audio = document.getElementById('audio');
    
    // LISTA DE NOMBRES (MODIFICA AQUÍ SEGÚN TUS NECESIDADES)
    const namesList = [
        "Ashey",
        "Lieska",
        "Mariankis",
        "Glenys",
        "Kelianny",
        "Maryelis",
        "Lorena",
        "Yumaira",
        "Glendysmar",
        "Albani",
        "Sorangel",
        "Carmen",
        "Onahily",
        "Belkis",
        "Naygerlit"
    ];
    
    let names = [...namesList];
    let currentAngle = 0;
    let isSpinning = false;
    let animationFrameId = null;

    // Inicializar ruleta al cargar
    wheelContainer.style.display = 'flex';
    resizeCanvas();
    drawWheel();

    // Redimensionar canvas según tamaño de pantalla
    function resizeCanvas() {
        const containerWidth = Math.min(window.innerWidth * 0.85, 500);
        wheelCanvas.width = containerWidth;
        wheelCanvas.height = containerWidth;
    }

    window.addEventListener('resize', () => {
        if (names.length > 0) {
            resizeCanvas();
            drawWheel();
        }
    });

    // Dibujar ruleta
    function drawWheel() {
        if (names.length === 0) return;

        const ctx = wheelCanvas.getContext('2d');
        const radius = wheelCanvas.width / 2;
        const segmentAngle = (2 * Math.PI) / names.length;

        ctx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);

        // Dibujar segmentos
        names.forEach((name, i) => {
            const angle = currentAngle + i * segmentAngle;
            
            // Color único por segmento
            const hue = (i * 360 / names.length) % 360;
            const color = `hsl(${hue}, 80%, 50%)`;
            
            // Dibujar sector
            ctx.beginPath();
            ctx.moveTo(radius, radius);
            ctx.arc(radius, radius, radius, angle, angle + segmentAngle);
            ctx.fillStyle = color;
            ctx.fill();

            // Dibujar texto
            ctx.save();
            ctx.translate(radius, radius);
            ctx.rotate(angle + segmentAngle / 2);
            ctx.textAlign = 'center';
            
            // Color de texto contrastante
            ctx.fillStyle = hue > 180 ? '#fff' : '#000';
            const fontSize = Math.max(14, Math.min(28, Math.floor(radius / 8)));
            ctx.font = `bold ${fontSize}px Arial, sans-serif`;
            ctx.fillText(name, radius * 0.7, 5);
            ctx.restore();
        });

        // Borde exterior
        ctx.beginPath();
        ctx.arc(radius, radius, radius, 0, 2 * Math.PI);
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Centro de la ruleta
        ctx.beginPath();
        ctx.arc(radius, radius, radius * 0.08, 0, 2 * Math.PI);
        ctx.fillStyle = '#2c3e50';
        ctx.fill();
    }

    // GIRAR EN SENTIDO HORARIO (ángulo positivo)
    spinBtn.addEventListener('click', () => {
        if (isSpinning || names.length === 0) return;

        isSpinning = true;
        spinBtn.disabled = true;
        spinBtn.style.opacity = '0.6';
        
        // Reproducir sonido
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(e => console.log("Audio blocked:", e));
        }

        // Calcular ángulo final (5-8 vueltas + segmento ganador)
        const spins = Math.floor(Math.random() * 3) + 5;
        const finalIndex = Math.floor(Math.random() * names.length);
        const segmentAngle = (2 * Math.PI) / names.length;
        
        const startAngle = currentAngle;
        const targetAngle = startAngle + (2 * Math.PI * spins) + (segmentAngle * finalIndex);
        
        const startTime = performance.now();
        const duration = 10000; // 10 segundos

        // Animación con requestAnimationFrame
        function animate(timestamp) {
            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing suave (desaceleración al final)
            const eased = 1 - Math.pow(1 - progress, 4);
            
            // Actualizar ángulo (sentido HORARIO = positivo)
            currentAngle = startAngle + (targetAngle - startAngle) * eased;
            drawWheel();
            
            if (progress < 1) {
                animationFrameId = requestAnimationFrame(animate);
            } else {
                finishSpin(finalIndex);
            }
        }
        
        requestAnimationFrame(animate);
    });

    // Finalizar giro y mostrar ganador
    function finishSpin(winnerIndex) {
        isSpinning = false;
        spinBtn.disabled = false;
        spinBtn.style.opacity = '1';
        
        const winner = names[winnerIndex];
        names.splice(winnerIndex, 1);

        if (names.length > 0) {
            drawWheel();
        }

        // Mostrar resultado
        Swal.fire({
            title: `🎉 ¡Ganador: ${winner}!`,
            text: names.length > 0 ? "¡Siguiente ronda!" : "¡Último ganador!",
            icon: "success",
            confirmButtonText: 'OK',
            timer: names.length === 0 ? 3000 : undefined,
            timerProgressBar: names.length === 0 ? true : false
        }).then(() => {
            if (names.length === 0) {
                // Reiniciar ruleta
                names = [...namesList];
                currentAngle = 0;
                drawWheel();
            }
        });
    }
});