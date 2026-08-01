// Quản lý đầu vào: Gộp chung ngắm và bắn làm một
const Input = {
    keys: { w: false, a: false, s: false, d: false, up: false, left: false, down: false, right: false },
    mouse: { x: 0, y: 0, isDown: false },

    joyLeft: { active: false, dx: 0, dy: 0, startX: 0, startY: 0, touchId: null },
    joyRight: { active: false, dx: 0, dy: 0, startX: 0, startY: 0, touchId: null },

    // Trạng thái bắn: Tự động kích hoạt khi đang giữ chuột (PC) hoặc đang kéo joystick phải (Mobile)
    get isFiring() {
        return this.mouse.isDown || this.joyRight.active;
    },

    resetKeys() {
        this.keys.w = false;
        this.keys.s = false;
        this.keys.a = false;
        this.keys.d = false;
        this.keys.up = false;
        this.keys.down = false;
        this.keys.left = false;
        this.keys.right = false;
        this.mouse.isDown = false;

        this.joyLeft.active = false;
        this.joyLeft.dx = 0;
        this.joyLeft.dy = 0;
        this.joyLeft.touchId = null;

        this.joyRight.active = false;
        this.joyRight.dx = 0;
        this.joyRight.dy = 0;
        this.joyRight.touchId = null;

        const leftThumb = document.getElementById("leftStickThumb");
        const rightThumb = document.getElementById("rightStickThumb");
        if (leftThumb) leftThumb.style.transform = `translate(0px, 0px)`;
        if (rightThumb) rightThumb.style.transform = `translate(0px, 0px)`;
    },

    init() {
        // --- 1. BÀN PHÍM (PC) ---
        window.addEventListener("keydown", (e) => {
            switch(e.key.toLowerCase()) {
                case 'w': this.keys.w = true; break;
                case 's': this.keys.s = true; break;
                case 'a': this.keys.a = true; break;
                case 'd': this.keys.d = true; break;
                case 'arrowup': this.keys.up = true; break;
                case 'arrowdown': this.keys.down = true; break;
                case 'arrowleft': this.keys.left = true; break;
                case 'arrowright': this.keys.right = true; break;
                case ' ': this.mouse.isDown = true; break; // Phím Space để bắn/ngắm
            }
        });

        window.addEventListener("keyup", (e) => {
            switch(e.key.toLowerCase()) {
                case 'w': this.keys.w = false; break;
                case 's': this.keys.s = false; break;
                case 'a': this.keys.a = false; break;
                case 'd': this.keys.d = false; break;
                case 'arrowup': this.keys.up = false; break;
                case 'arrowdown': this.keys.down = false; break;
                case 'arrowleft': this.keys.left = false; break;
                case 'arrowright': this.keys.right = false; break;
                case ' ': this.mouse.isDown = false; break;
            }
        });

        // --- 2. CHUỘT (PC) - Click giữ chuột trái để xoay nòng và tự động bắn liên thanh ---
        window.addEventListener("mousemove", (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        window.addEventListener("mousedown", (e) => {
            if (e.button === 0) { this.mouse.isDown = true; }
        });

        window.addEventListener("mouseup", (e) => {
            if (e.button === 0) { this.mouse.isDown = false; }
        });

        // --- 3. CẢM ỨNG (MOBILE JOYSTICK) ---
        const leftJoyEl = document.getElementById("leftJoystick");
        const leftThumb = document.getElementById("leftStickThumb");
        const rightJoyEl = document.getElementById("rightControlArea");
        const rightThumb = document.getElementById("rightStickThumb");

        if (leftJoyEl) {
            leftJoyEl.addEventListener("touchstart", (e) => {
                e.preventDefault();
                let touch = e.changedTouches[0];
                if (!this.joyLeft.active) {
                    this.joyLeft.active = true;
                    this.joyLeft.touchId = touch.identifier;
                    this.joyLeft.startX = touch.clientX;
                    this.joyLeft.startY = touch.clientY;
                }
            }, { passive: false });
        }

        if (rightJoyEl) {
            rightJoyEl.addEventListener("touchstart", (e) => {
                e.preventDefault();
                let touch = e.changedTouches[0];
                if (!this.joyRight.active) {
                    this.joyRight.active = true;
                    this.joyRight.touchId = touch.identifier;
                    this.joyRight.startX = touch.clientX;
                    this.joyRight.startY = touch.clientY;
                }
            }, { passive: false });
        }

        window.addEventListener("touchmove", (e) => {
            for (let i = 0; i < e.changedTouches.length; i++) {
                let touch = e.changedTouches[i];

                if (this.joyLeft.active && touch.identifier === this.joyLeft.touchId) {
                    let dx = touch.clientX - this.joyLeft.startX;
                    let dy = touch.clientY - this.joyLeft.startY;
                    let dist = Math.hypot(dx, dy);
                    let maxDist = 40;
                    if (dist > maxDist) {
                        dx = (dx / dist) * maxDist;
                        dy = (dy / dist) * maxDist;
                    }
                    this.joyLeft.dx = dx / maxDist;
                    this.joyLeft.dy = dy / maxDist;
                    if (leftThumb) leftThumb.style.transform = `translate(${dx}px, ${dy}px)`;
                }

                if (this.joyRight.active && touch.identifier === this.joyRight.touchId) {
                    let dx = touch.clientX - this.joyRight.startX;
                    let dy = touch.clientY - this.joyRight.startY;
                    let dist = Math.hypot(dx, dy);
                    let maxDist = 40;
                    if (dist > maxDist) {
                        dx = (dx / dist) * maxDist;
                        dy = (dy / dist) * maxDist;
                    }
                    this.joyRight.dx = dx / maxDist;
                    this.joyRight.dy = dy / maxDist;
                    if (rightThumb) rightThumb.style.transform = `translate(${dx}px, ${dy}px)`;
                }
            }
        }, { passive: true });

        const handleTouchEnd = (e) => {
            for (let i = 0; i < e.changedTouches.length; i++) {
                let touch = e.changedTouches[i];
                if (touch.identifier === this.joyLeft.touchId) {
                    this.joyLeft.active = false;
                    this.joyLeft.dx = 0;
                    this.joyLeft.dy = 0;
                    this.joyLeft.touchId = null;
                    if (leftThumb) leftThumb.style.transform = `translate(0px, 0px)`;
                }
                if (touch.identifier === this.joyRight.touchId) {
                    this.joyRight.active = false;
                    this.joyRight.dx = 0;
                    this.joyRight.dy = 0;
                    this.joyRight.touchId = null;
                    if (rightThumb) rightThumb.style.transform = `translate(0px, 0px)`;
                }
            }
        };

        window.addEventListener("touchend", handleTouchEnd);
        window.addEventListener("touchcancel", handleTouchEnd);
    }
};