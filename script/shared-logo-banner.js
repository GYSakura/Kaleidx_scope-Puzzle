(() => {
  const banners = document.querySelectorAll('.shared-top-brand');
  if (!banners.length) return;

  banners.forEach((banner) => {
    const canvas = banner.querySelector('.shared-top-brand-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const stars = [];
    const starCount = 150;
    const spiralArms = 3;
    let width = 0;
    let height = 0;
    let time = Math.random() * 500;

    class GalaxyStar {
      constructor() {
        this.arm = Math.floor(Math.random() * spiralArms);
        this.distance = 14 + Math.random() * 82;
        this.baseAngle = (this.arm / spiralArms) * Math.PI * 2;
        this.spiralAngle = (this.distance / 82) * 2.2 + (Math.random() - 0.5) * 0.75;
        this.angle = this.baseAngle + this.spiralAngle;
        this.speed = (0.0025 + Math.random() * 0.004) * (1 + 32 / (this.distance + 24));
        this.size = Math.random() * 1.5 + 0.35;
        this.scatter = (Math.random() - 0.5) * this.distance * 0.22;
        this.twinkleSpeed = 0.012 + Math.random() * 0.02;
        this.twinkleOffset = Math.random() * Math.PI * 2;
        const colors = [
          [180, 140, 255],
          [140, 170, 255],
          [220, 185, 255],
          [210, 220, 255],
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update(frameTime) {
        this.angle += this.speed;
        this.twinkle = 0.35 + 0.65 * Math.abs(Math.sin(frameTime * this.twinkleSpeed + this.twinkleOffset));
      }

      draw(centerX, centerY) {
        const x = centerX + Math.cos(this.angle) * (this.distance + this.scatter);
        const y = centerY + Math.sin(this.angle) * (this.distance * 0.52 + this.scatter * 0.38);
        const alpha = this.twinkle * (0.24 + 0.7 * Math.min(1, this.distance / 70));

        ctx.beginPath();
        ctx.arc(x, y, this.size * this.twinkle, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color[0]}, ${this.color[1]}, ${this.color[2]}, ${alpha})`;
        ctx.fill();

        if (this.size > 1 && this.twinkle > 0.68) {
          ctx.beginPath();
          ctx.arc(x, y, this.size * 2.7, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${this.color[0]}, ${this.color[1]}, ${this.color[2]}, ${alpha * 0.1})`;
          ctx.fill();
        }
      }
    }

    function resize() {
      const rect = banner.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = width;
      canvas.height = height;
    }

    function drawCore(centerX, centerY) {
      const coreGlow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, width * 0.24);
      coreGlow.addColorStop(0, 'rgba(155, 109, 255, 0.11)');
      coreGlow.addColorStop(0.45, 'rgba(109, 139, 255, 0.05)');
      coreGlow.addColorStop(1, 'rgba(155, 109, 255, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, width, height);
    }

    function animate() {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      drawCore(centerX, centerY);

      for (const star of stars) {
        star.update(time);
        star.draw(centerX, centerY);
      }

      requestAnimationFrame(animate);
    }

    for (let i = 0; i < starCount; i += 1) {
      stars.push(new GalaxyStar());
    }

    resize();
    window.addEventListener('resize', resize);
    animate();
  });
})();
