// Quản lý AI thông minh cho xe tăng Bot (State Machine)
class BotTank extends Tank {
    constructor(x, y) {
        super(x, y, "#ff4444", false);
        this.visionRange = 600; 
        this.shootTimer = 0;
        
        // --- RANDOM SỐ LẦN TRÚNG ĐẠN (MÁU CỦA BOT) ---
        // Random số mạng cần bắn: 1, 2 hoặc 3 lần
        let lives = Math.floor(Math.random() * 3) + 1; 
        this.maxHealth = lives * 100; // 1 mạng = 100 máu, 2 mạng = 200, 3 mạng = 300
        this.health = this.maxHealth;
        
        this.wanderAngle = Math.random() * Math.PI * 2;
        this.wanderTimer = 0;
    }

    update(playerX, playerY, walls, bullets) {
        // Tính khoảng cách tới người chơi
        let distToPlayer = Math.hypot(playerX - this.x, playerY - this.y);

        // --- HỆ THỐNG TRẠNG THÁI (STATE MACHINE) ---
        if (distToPlayer < this.visionRange) {
            this.state = "ATTACK";
        } else {
            this.state = "WANDER"; // Đổi từ IDLE sang WANDER (Đi lang thang)
        }

        // --- XỬ LÝ HÀNH VI ---
        if (this.state === "ATTACK") {
            // 1. Tấn công người chơi
            let targetAngle = Math.atan2(playerY - this.y, playerX - this.x);
            
            this.turretAngle = targetAngle;
            this.angle = targetAngle;

            let nextX = this.x + Math.cos(targetAngle) * 1.0;
            let nextY = this.y + Math.sin(targetAngle) * 1.0;

            let colliding = false;
            for (let w of walls) {
                if (nextX > w.x - 15 && nextX < w.x + w.w + 15 && nextY > w.y - 15 && nextY < w.y + w.h + 15) {
                    colliding = true;
                    break;
                }
            }

            if (!colliding) {
                this.x = nextX;
                this.y = nextY;
            } else {
                this.y += 0.8;
            }

            // Nhả đạn tấn công
            this.shootTimer++;
            if (this.shootTimer > 50) {
                let bx = this.x + Math.cos(this.turretAngle) * 25;
                let by = this.y + Math.sin(this.turretAngle) * 25;
                bullets.push(new Bullet(bx, by, this.turretAngle, false));
                this.shootTimer = 0;
            }

        } else if (this.state === "WANDER") {
            // 2. Di chuyển ngẫu nhiên (Tuần tra) khi chưa thấy người chơi
            this.wanderTimer++;
            // Cứ sau mỗi khoảng thời gian (ví dụ 100 khung hình) hoặc khi đổi hướng thì đổi góc đi
            if (this.wanderTimer > 120 || Math.random() < 0.02) {
                this.wanderAngle = Math.random() * Math.PI * 2;
                this.wanderTimer = 0;
            }

            // Hướng di chuyển và hướng nòng súng quay theo hướng đi
            this.angle = this.wanderAngle;
            this.turretAngle = this.wanderAngle;

            let nextX = this.x + Math.cos(this.wanderAngle) * 0.6; // Tốc độ đi lang thang chậm hơn chút
            let nextY = this.y + Math.sin(this.wanderAngle) * 0.6;

            // Kiểm tra va chạm tường khi đi lang thang
            let colliding = false;
            for (let w of walls) {
                if (nextX > w.x - 15 && nextX < w.x + w.w + 15 && nextY > w.y - 15 && nextY < w.y + w.h + 15) {
                    colliding = true;
                    break;
                }
            }

            // Nếu không vướng tường và không đi ra sát biên map quá thì cứ di chuyển
            if (!colliding && nextX > 50 && nextX < 2350 && nextY > 50 && nextY < 2350) {
                this.x = nextX;
                this.y = nextY;
            } else {
                // Nếu vướng tường thì lập tức đổi hướng đi ngay
                this.wanderAngle = Math.random() * Math.PI * 2;
            }
        }
    }
}