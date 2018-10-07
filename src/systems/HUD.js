export class HUD {
  constructor() {
    this.radarRadius = 56;
    this.radarRange = 1400;
  }

  _drawBar(ctx, x, y, width, height, ratio, fillColor, borderColor = '#4b6584') {
    const clamped = Math.max(0, Math.min(1, ratio));
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, width, height);

    if (clamped > 0) {
      ctx.fillStyle = fillColor;
      ctx.fillRect(x + 2, y + 2, (width - 4) * clamped, height - 4);
    }
  }

  renderRadar(ctx, viewport, player, asteroids, enemies, crystals) {
    if (!player) return;
    const cx = viewport.width - this.radarRadius - 24;
    const cy = viewport.height - this.radarRadius - 24;
    const r = this.radarRadius;
    const scale = r / this.radarRange;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(7, 9, 14, 0.72)';
    ctx.fill();
    ctx.strokeStyle = '#3867d6';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56, 103, 214, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const drawBlip = (entity, color, size) => {
      const dx = (entity.pos.x - player.pos.x) * scale;
      const dy = (entity.pos.y - player.pos.y) * scale;
      const distSq = dx * dx + dy * dy;
      if (distSq > (r - 3) * (r - 3)) return;
      ctx.fillStyle = color;
      ctx.fillRect(cx + dx - size * 0.5, cy + dy - size * 0.5, size, size);
    };

    if (asteroids) {
      for (let i = 0; i < asteroids.length; i += 1) {
        drawBlip(asteroids[i], '#778ca3', 2);
      }
    }
    if (crystals) {
      for (let i = 0; i < crystals.length; i += 1) {
        drawBlip(crystals[i], '#55efc4', 2);
      }
    }
    if (enemies) {
      for (let i = 0; i < enemies.length; i += 1) {
        drawBlip(enemies[i], '#ff7675', 3);
      }
    }

    ctx.fillStyle = '#7ef9ff';
    ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);
    ctx.restore();
  }

  render(ctx, viewport, state) {
    const { player, score = 0, bestScore = 0, wave = 1, ore = 0, asteroids, enemies, crystals } = state;
    if (!player) return;

    ctx.save();
    ctx.font = '13px monospace';
    ctx.textBaseline = 'top';

    ctx.fillStyle = '#a5b1c2';
    ctx.fillText('HULL', 20, 20);
    this._drawBar(ctx, 78, 20, 150, 12, player.hull / player.maxHull, '#20bf6b');

    ctx.fillStyle = '#a5b1c2';
    ctx.fillText('SHIELD', 20, 38);
    this._drawBar(ctx, 78, 38, 150, 12, player.shield / player.maxShield, '#45aaf2');

    ctx.fillStyle = player.overheated ? '#eb3b5a' : '#a5b1c2';
    ctx.fillText(player.overheated ? 'OVERHEAT' : 'HEAT', 20, 56);
    const heatColor = player.overheated ? '#eb3b5a' : (player.heat > 75 ? '#fa8231' : '#fed330');
    this._drawBar(ctx, 78, 56, 150, 12, player.heat / player.maxHeat, heatColor);

    ctx.textAlign = 'right';
    const rightX = viewport.width - 20;
    ctx.fillStyle = '#d1d8e0';
    ctx.fillText(`SCORE  ${Math.floor(score)}`, rightX, 20);
    ctx.fillStyle = '#778ca3';
    ctx.fillText(`BEST   ${Math.floor(Math.max(score, bestScore))}`, rightX, 38);
    ctx.fillStyle = '#7ef9ff';
    ctx.fillText(`WAVE ${wave}   ORE ${ore}`, rightX, 56);

    this.renderRadar(ctx, viewport, player, asteroids, enemies, crystals);
    ctx.restore();
  }
}
