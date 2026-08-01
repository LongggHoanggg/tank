const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const miniMapCanvas = document.getElementById("miniMap");
const miniCtx = miniMapCanvas.getContext("2d");

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Khởi tạo người chơi ở giữa bản đồ rộng
let player = new Tank(MapManager.width / 2, MapManager.height / 2, "#0099ff", true);
let bots = [];
let bullets = [];
let healthPacks = []; // Mảng chứa các cục hồi máu

// Hàm sinh ngẫu nhiên cục máu trên bản đồ
function spawnHealthPacks() {
    healthPacks = [];
    for (let i = 0; i < 6; i++) {
        healthPacks.push({
            x: Math.random() * (MapManager.width - 400) + 200,
            y: Math.random() * (MapManager.height - 400) + 200,
            radius: 10
        });
    }
}

function initGame() {
    MapManager.generate();
    player.x = MapManager.width / 2;
    player.y = MapManager.height / 2;
    player.health = 100;
    bullets = []; 

    if (typeof Input.resetKeys === 'function') {
        Input.resetKeys();
    }

    // Sinh ngẫu nhiên các cục hồi máu mới khi bắt đầu game
    spawnHealthPacks();

    bots = [];
    // Tạo 20 con Bot nhưng đảm bảo không xuất hiện quá gần người chơi
    for (let i = 0; i < 20; i++) {
        let bx, by;
        let distance;
        
        do {
            bx = Math.random() * (MapManager.width - 400) + 200;
            by = Math.random() * (MapManager.height - 400) + 200;
            distance = Math.hypot(bx - player.x, by - player.y);
        } while (distance < 700);

        bots.push(new BotTank(bx, by));
    }
}

Input.init();
initGame();

function update() {
    // 1. Di chuyển thân xe người chơi
    let moveX = 0;
    let moveY = 0;

    if (Input.keys.w || Input.keys.up) moveY -= 1;
    if (Input.keys.s || Input.keys.down) moveY += 1;
    if (Input.keys.a || Input.keys.left) moveX -= 1;
    if (Input.keys.d || Input.keys.right) moveX += 1;

    if (moveX === 0 && moveY === 0 && Input.joyLeft.active) {
        moveX = Input.joyLeft.dx;
        moveY = Input.joyLeft.dy;
    }

    if (moveX !== 0 || moveY !== 0) {
        player.angle = Math.atan2(moveY, moveX);
        let nextX = player.x + Math.cos(player.angle) * player.speed;
        let nextY = player.y + Math.sin(player.angle) * player.speed;

        let halfSize = player.size / 2;
        player.x = Math.max(halfSize, Math.min(MapManager.width - halfSize, nextX));
        player.y = Math.max(halfSize, Math.min(MapManager.height - halfSize, nextY));
    }

    // 2. Chỉnh hướng ngắm nòng súng
    if (Input.joyRight.active) {
        player.turretAngle = Math.atan2(Input.joyRight.dy, Input.joyRight.dx);
    } else {
        let cameraX = player.x - canvas.width / 2;
        let cameraY = player.y - canvas.height / 2;
        let worldMouseX = Input.mouse.x + cameraX;
        let worldMouseY = Input.mouse.y + cameraY;
        player.turretAngle = Math.atan2(worldMouseY - player.y, worldMouseX - player.x);
    }

    // 3. Người chơi bắn đạn
    if (Input.isFiring && player.cooldown <= 0) {
        let bx = player.x + Math.cos(player.turretAngle) * 25;
        let by = player.y + Math.sin(player.turretAngle) * 25;
        bullets.push(new Bullet(bx, by, player.turretAngle, true));
        player.cooldown = 25; 
    }
    if (player.cooldown > 0) player.cooldown--;

    // 4. Cập nhật AI cho Bot
    for (let bot of bots) {
        bot.update(player.x, player.y, MapManager.walls, bullets);
    }

    // 5. Cập nhật đạn và va chạm
    for (let b of bullets) {
        b.update(MapManager.walls, MapManager.width, MapManager.height);

        if (b.isPlayer) {
            for (let i = bots.length - 1; i >= 0; i--) {
                let bot = bots[i];
                if (Math.hypot(b.x - bot.x, b.y - bot.y) < 20) {
                    b.active = false;
                    
                    bot.health -= 100; 
                    if (bot.health <= 0) {
                        bots.splice(i, 1);
                    }
                }
            }
        }
        else {
            if (Math.hypot(b.x - player.x, b.y - player.y) < 20) {
                b.active = false;
                player.health -= 10;
                if (player.health <= 0) {
                    alert("Thua mất rồi! Thử lại nhé.");
                    initGame();
                }
            }
        }
    }
    bullets = bullets.filter(b => b.active);

    // 6. Kiểm tra người chơi nhặt cục hồi máu (+30 máu)
    for (let i = healthPacks.length - 1; i >= 0; i--) {
        let pack = healthPacks[i];
        if (Math.hypot(player.x - pack.x, player.y - pack.y) < player.size / 2 + pack.radius) {
            // Hồi 30 máu, không vượt quá maxHealth (100)
            player.health = Math.min(player.maxHealth, player.health + 20);
            healthPacks.splice(i, 1); // Nhặt xong biến mất
        }
    }

    // Cập nhật thanh máu giao diện góc màn hình
    let hpPercent = Math.max(0, (player.health / player.maxHealth) * 100);
    document.getElementById("playerHpFill").style.width = hpPercent + "%";
    document.getElementById("botCount").innerText = bots.length;

    if (bots.length === 0) {
        alert("Chúc mừng bạn đã tiêu diệt hết Bot!");
        initGame();
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- ĐẶT CAMERA ĐI THEO NGƯỜI CHƠI ---
    ctx.save();
    let cameraX = player.x - canvas.width / 2;
    let cameraY = player.y - canvas.height / 2;
    ctx.translate(-cameraX, -cameraY);

    // Vẽ bản đồ và thực thể
    MapManager.draw(ctx);

    // Vẽ các cục hồi máu trên bản đồ (Hình tròn xanh lá + dấu cộng trắng)
    for (let pack of healthPacks) {
        ctx.fillStyle = "#00ff00";
        ctx.beginPath();
        ctx.arc(pack.x, pack.y, pack.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.fillRect(pack.x - 5, pack.y - 1.5, 10, 3);
        ctx.fillRect(pack.x - 1.5, pack.y - 5, 3, 10);
    }

    // Vẽ tia laser ngắm
    ctx.strokeStyle = "rgba(0, 255, 204, 0.4)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(player.x + Math.cos(player.turretAngle) * 200, player.y + Math.sin(player.turretAngle) * 200);
    ctx.stroke();
    ctx.setLineDash([]);

    player.draw(ctx);

    for (let bot of bots) {
        bot.draw(ctx);
    }

    for (let b of bullets) {
        b.draw(ctx);
    }

    ctx.restore();

    // --- VẼ MINI-MAP ---
    drawMiniMap();
}

function drawMiniMap() {
    miniCtx.clearRect(0, 0, miniMapCanvas.width, miniMapCanvas.height);

    let scaleX = miniMapCanvas.width / MapManager.width;
    let scaleY = miniMapCanvas.height / MapManager.height;

    miniCtx.fillStyle = "#777";
    for (let w of MapManager.walls) {
        miniCtx.fillRect(w.x * scaleX, w.y * scaleY, w.w * scaleX, w.h * scaleY);
    }

    // Vẽ các cục máu trên mini-map (màu xanh lá nhỏ)
    miniCtx.fillStyle = "#00ff00";
    for (let pack of healthPacks) {
        miniCtx.beginPath();
        miniCtx.arc(pack.x * scaleX, pack.y * scaleY, 2, 0, Math.PI * 2);
        miniCtx.fill();
    }

    miniCtx.fillStyle = "#ff4444";
    for (let bot of bots) {
        miniCtx.beginPath();
        miniCtx.arc(bot.x * scaleX, bot.y * scaleY, 3, 0, Math.PI * 2);
        miniCtx.fill();
    }

    miniCtx.fillStyle = "#0099ff";
    miniCtx.beginPath();
    miniCtx.arc(player.x * scaleX, player.y * scaleY, 4, 0, Math.PI * 2);
    miniCtx.fill();
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

loop();