/* =========================================
   SISTEMA DE TEMA INTELIGENTE (Auto/Light/Dark)
========================================= */

const themeSelector = document.getElementById('themeSelector');
const systemMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

// Função para aplicar o tema baseada na escolha
function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.remove('light-mode');
    } else if (theme === 'light') {
        document.body.classList.add('light-mode');
    }
}

// Lógica para o modo Automático (Sincroniza com o Sistema)
function handleSystemThemeChange(event) {
    if (themeSelector.value === 'auto') {
        applyTheme(event.matches ? 'dark' : 'light');
    }
}

// Monitora mudanças no tema do sistema operacional em tempo real
systemMediaQuery.addEventListener('change', handleSystemThemeChange);

// Função chamada quando o usuário muda o <select>
function updateThemeMode() {
    const selectedTheme = themeSelector.value;
    localStorage.setItem('uxBridgeTheme', selectedTheme); // Salva preferência

    if (selectedTheme === 'auto') {
        // Aplica o tema atual do sistema
        applyTheme(systemMediaQuery.matches ? 'dark' : 'light');
    } else {
        // Aplica o tema escolhido explicitamente
        applyTheme(selectedTheme);
    }
}

// Inicialização do Tema ao carregar a página
function initTheme() {
    // Recupera preferência salva ou define 'auto' como padrão
    const savedTheme = localStorage.getItem('uxBridgeTheme') || 'auto';
    themeSelector.value = savedTheme; // Atualiza o visual do <select>

    if (savedTheme === 'auto') {
        // Inicializa com o tema do sistema
        applyTheme(systemMediaQuery.matches ? 'dark' : 'light');
    } else {
        // Inicializa com o tema salvo
        applyTheme(savedTheme);
    }
}

// Chama a inicialização imediatamente
initTheme();


/* =========================================
   LÓGICA DO QR CODE (Intacta)
========================================= */

let currentTab = 'whatsapp';
let currentUrl = '';

// Inicializa a biblioteca QRCodeStyling com configurações padrão pro Dark Mode
const qrCode = new QRCodeStyling({
    width: 250,
    height: 250,
    data: "https://uxbridge.com.br",
    margin: 10,
    dotsOptions: { color: "#0B0F19", type: "square" }, // Padrão ponto escuro
    backgroundOptions: { color: "#ffffff" }, // Fundo sempre branco pro QR ser legível
    cornersSquareOptions: { type: "square", color: "#0B0F19" }
});

// Anexa o QR Code na div da direita
qrCode.append(document.getElementById("qr-canvas"));

function switchTab(tabId) {
    currentTab = tabId;
    
    // Atualiza visual dos botões
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
    });
    event.currentTarget.classList.add('active');
    event.currentTarget.setAttribute('aria-selected', 'true');
    
    // Atualiza painéis de conteúdo
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    const targetPanelId = tabId === 'whatsapp' ? 'panel-wa' : 'panel-li';
    document.getElementById(targetPanelId).classList.add('active');

    // Restaura visualização dos controles de customização se necessário
    if (tabId === 'link') {
        document.getElementById('custom-panel').style.display = 'block';
        document.getElementById('custom-divider').style.display = 'block';
        document.getElementById('qr-preview-container').style.display = 'flex';
    } else {
        // No whats, depende do radio button
        toggleWaMode();
    }

    updatePreview();
}

function toggleWaMode() {
    // Garante que só roda se estivermos na aba whats
    if (currentTab !== 'whatsapp') return;

    const mode = document.querySelector('input[name="wa-mode"]:checked').value;
    const customPanel = document.getElementById('custom-panel');
    const customDivider = document.getElementById('custom-divider');
    const qrPreviewArea = document.getElementById('qr-preview-container');

    if (mode === 'link') {
        customPanel.style.display = 'none';
        customDivider.style.display = 'none';
        qrPreviewArea.style.display = 'none'; // Esconde visualização
    } else {
        customPanel.style.display = 'block';
        customDivider.style.display = 'block';
        qrPreviewArea.style.display = 'flex'; // Mostra visualização
    }
}

function updatePreview() {
    const linkInput = document.getElementById('generatedLink');
    
    // 1. Gera a URL correta baseada na aba ativa
    if (currentTab === 'whatsapp') {
        const phone = document.getElementById('phone').value.replace(/\D/g, '');
        const message = encodeURIComponent(document.getElementById('message').value);
        if (phone.length > 0) {
            currentUrl = `https://wa.me/${phone}?text=${message}`;
        } else {
            currentUrl = '';
        }
    } else if (currentTab === 'link') {
        currentUrl = document.getElementById('anyUrl').value;
    }

    // Atualiza o input de texto do link
    linkInput.value = currentUrl;

    // 2. Coleta as configurações de estilo atuais
    const color = document.getElementById('qrColor').value;
    const shape = document.getElementById('qrShape').value;
    
    let cornersType = "square";
    if (shape === "rounded") cornersType = "extra-rounded";
    if (shape === "dots") cornersType = "dot";

    // 3. Atualiza o QR Code visualmente se houver URL
    if (currentUrl.length > 5) {
        qrCode.update({
            data: currentUrl,
            dotsOptions: { color: color, type: shape },
            cornersSquareOptions: { type: cornersType, color: color }
        });
    }
}

function copyLink() {
    const copyText = document.getElementById("generatedLink");
    if(!copyText.value) return;
    
    copyText.select();
    navigator.clipboard.writeText(copyText.value).then(() => {
        const btn = event.target;
        btn.innerText = "Copiado!";
        btn.style.backgroundColor = "var(--primary)";
        btn.style.color = "#white";
        
        setTimeout(() => {
            btn.innerText = "Copiar";
            btn.style.backgroundColor = ""; // Restaura padrão
            btn.style.color = "";
        }, 2000);
    });
}

function downloadQR(extension) {
    if (!currentUrl) {
        alert("Por favor, insira os dados para gerar o QR Code primeiro.");
        return;
    }
    // Faz o download usando a biblioteca
    qrCode.download({ name: `UX-Bridge-QR`, extension: extension });
}


/* =========================================
   SISTEMA DE PARTÍCULAS INTERATIVAS
========================================= */
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");

let particleArray = [];
let mouse = { x: undefined, y: undefined, radius: 130 };

window.addEventListener('mousemove', function(event) {
    mouse.x = event.x; mouse.y = event.y;
});
window.addEventListener('mouseout', function() {
    mouse.x = undefined; mouse.y = undefined;
});

class Particle {
    constructor() {
        this.angle = Math.random() * Math.PI * 2;
        this.orbitRadius = (Math.random() * 300) + 280; 
        this.speed = (Math.random() * 0.002) + 0.0005;
        this.waveAmplitude = Math.random() * 20;
        this.waveSpeed = Math.random() * 0.02;
        this.waveAngle = Math.random() * Math.PI * 2;
        this.size = Math.random() * 1.5;
        this.weight = (Math.random() * 2) + 1;
        this.x = 0; this.y = 0;
    }
    
    update(centerX, centerY) {
        this.angle += this.speed;
        this.waveAngle += this.waveSpeed;
        
        let currentRadius = this.orbitRadius + Math.sin(this.waveAngle) * this.waveAmplitude;
        let baseX = centerX + Math.cos(this.angle) * currentRadius;
        let baseY = centerY + Math.sin(this.angle) * currentRadius;

        if (mouse.x !== undefined && mouse.y !== undefined) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < mouse.radius) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (mouse.radius - distance) / mouse.radius;
                this.x -= forceDirectionX * force * 5;
                this.y -= forceDirectionY * force * 5;
            } else {
                this.x += (baseX - this.x) * 0.05;
                this.y += (baseY - this.y) * 0.05;
            }
        } else {
            this.x += (baseX - this.x) * 0.05;
            this.y += (baseY - this.y) * 0.05;
        }
    }
    
    draw(color) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = color;
        ctx.fill();
    }
}

function initParticles() {
    particleArray = [];
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    for (let i = 0; i < 600; i++) particleArray.push(new Particle());
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    // Pega a cor baseada no tema atual para as partículas
    const rootStyles = getComputedStyle(document.body);
    const rgb = rootStyles.getPropertyValue('--particle-color').trim();
    const particleColor = `rgba(${rgb}, 0.4)`;
    
    if (mouse.x !== undefined && mouse.y !== undefined) {
        const glowColor = document.body.classList.contains('light-mode') 
            ? 'rgba(79, 70, 229, 0.06)' 
            : 'rgba(147, 51, 234, 0.1)';
            
        ctx.beginPath();
        let gradient = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 150);
        gradient.addColorStop(0, glowColor);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.arc(mouse.x, mouse.y, 150, 0, Math.PI * 2);
        ctx.fill();
    }
    
    for (let i = 0; i < particleArray.length; i++) {
        particleArray[i].update(centerX, centerY);
        particleArray[i].draw(particleColor);
    }
    requestAnimationFrame(animateParticles);
}

window.addEventListener('resize', function() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
});

// Inicialização
initParticles();
animateParticles();