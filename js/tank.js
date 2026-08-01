// Quản lý lớp đạn bay
class Bullet {
    constructor(x, y, angle, isPlayer) {
        this.x = x;
        this.y = y;
        this.startX = x; // Lưu lại tọa độ xuất phát để tính khoảng cách bay
        this.startY = y;
        this.isPlayer = isPlayer;
        // Đạn bot bay chậm (3), đạn người chơi bay nhanh (7)
        this.speed = this.isPlayer ? 7 : 3; 
        this.angle = angle;
        this.radius = 4;
        this.active = true;
        
        // GIỚI HẠN TẦM BẮN (Pixel)
        // Nếu là đạn của người chơi, tầm bắn tối đa là 500 pixel. Đạn bot có thể cho bay xa hơn tùy ý.
        this.maxRange = this.isPlayer ? 500 : 800; 
    }

    update(walls, canvasWidth, canvasHeight) {
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;

        // Tính khoảng cách viên đạn đã bay được từ lúc bắn ra
        let distanceTraveled = Math.hypot(this.x - this.startX, this.y - this.startY);
        if (distanceTraveled > this.maxRange) {
            this.active = false; // Hết tầm bay thì hủy viên đạn
        }

        // Va chạm biên màn hình (tính theo kích thước map lớn)
        if (this.x < 0 || this.x > canvasWidth || this.y < 0 || this.y > canvasHeight) {
            this.active = false;
        }

        // Va chạm với tường gạch
        for (let w of walls) {
            if (this.x > w.x && this.x < w.x + w.w && this.y > w.y && this.y < w.y + w.h) {
                this.active = false;
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.isPlayer ? "#00ffcc" : "#ff4444";
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Quản lý lớp xe tăng
class Tank {
    constructor(x, y, color, isPlayer = false) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.isPlayer = isPlayer;
        this.maxHealth = 100;
        this.size = 30;
        this.angle = 0;        // Hướng quay của thân xe
        this.turretAngle = 0;  // Hướng quay của nòng súng
        this.speed = 2;
        this.health = 100;
        this.cooldown = 0;
    }

    // draw(ctx) {
    //     // 1. Vẽ phần thân xe tăng
    //     ctx.save();
    //     ctx.translate(this.x, this.y);
    //     ctx.rotate(this.angle);
    //     ctx.fillStyle = this.color;
    //     ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
        
    //     // Vẽ xích xe tăng hai bên
    //     ctx.fillStyle = "#000";
    //     ctx.fillRect(-this.size/2 - 4, -this.size/2, 4, this.size);
    //     ctx.fillRect(this.size/2, -this.size/2, 4, this.size);
    //     ctx.restore();

    //     // 2. Vẽ nòng súng (xoay độc lập theo hướng ngắm)
    //     ctx.save();
    //     ctx.translate(this.x, this.y);
    //     ctx.rotate(this.turretAngle);
    //     ctx.fillStyle = "#ffffff";
    //     ctx.fillRect(0, -4, this.size * 0.8, 8);
    //     ctx.restore();
    // }



    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // --- Vẽ thân xe tăng ---
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.strokeStyle = "#111";
        ctx.strokeRect(-this.size / 2, -this.size / 2, this.size, this.size);

        ctx.rotate(-this.angle);
        ctx.rotate(this.turretAngle);

        // --- Vẽ nòng súng ---
        ctx.fillStyle = "#333";
        ctx.fillRect(0, -5, 25, 10);

        ctx.restore();

        // --- VẼ THANH MÁU CHUẨN (Dùng chung cho cả Player và Bot) ---
        let barWidth = 40;
        let barHeight = 5;
        // Tính tỷ lệ máu dựa trên maxHealth riêng của từng con (Player = 100, Bot = 100/200/300)
        let hpPercent = Math.max(0, this.health / this.maxHealth); 

        // Khung nền đen mờ của thanh máu
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(this.x - barWidth / 2, this.y - this.size / 2 - 12, barWidth, barHeight);

        // Viền nhẹ cho thanh máu nhìn sắc nét
        ctx.strokeStyle = "#222";
        ctx.strokeRect(this.x - barWidth / 2, this.y - this.size / 2 - 12, barWidth, barHeight);

        // Phần máu hiện tại (Người chơi màu xanh ngọc, Bot màu đỏ)
        ctx.fillStyle = this.isPlayer ? "#00ffcc" : "#ff4444";
        ctx.fillRect(this.x - barWidth / 2, this.y - this.size / 2 - 12, barWidth * hpPercent, barHeight);
    }
}