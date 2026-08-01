const MapManager = {
    walls: [],
    width: 3600,  // Mở rộng chiều rộng map
    height: 3600, // Mở rộng chiều cao map

    generate() {
        this.walls = [];
        // Tạo các khối tường rải rác ngẫu nhiên trong bản đồ rộng 2400x2400
        for (let i = 0; i < 35; i++) {
            let w = Math.random() > 0.5 ? 120 : 40;
            let h = w === 120 ? 40 : 120;
            let x = Math.random() * (this.width - 200) + 100;
            let y = Math.random() * (this.height - 200) + 100;
            this.walls.push({ x, y, w, h });
        }
    },

    draw(ctx) {
        ctx.fillStyle = "#444";
        for (let w of this.walls) {
            ctx.fillRect(w.x, w.y, w.w, w.h);
            ctx.strokeStyle = "#222";
            ctx.strokeRect(w.x, w.y, w.w, w.h);
        }
    }
};