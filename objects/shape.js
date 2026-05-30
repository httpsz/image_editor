/**
 * objects/shape.js
 * 図形オブジェクト（四角・円・三角・線・集中線）
 */

class ShapeObject extends BaseObject {
  constructor() {
    super('shape');
    this.shape       = 'rect';    // rect / ellipse / triangle / line / burst
    this.fillColor   = '#4a90d9';
    this.fillAlpha   = 1;
    this.strokeColor = '#ffffff';
    this.strokeWidth = 0;
    this.strokeAlpha = 1;
    this.width       = 150;
    this.height      = 150;
    // 集中線専用
    this.burstLines  = 24;
    this.burstInner  = 0.3;      // 内径比率
    this.name        = '図形_' + this.id;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.rotate(this.rotation * Math.PI / 180);
    ctx.globalAlpha = this.opacity;

    const w = this.width;
    const h = this.height;
    const hw = w / 2;
    const hh = h / 2;

    switch (this.shape) {
      case 'rect':
        this._applyFill(ctx);
        ctx.fillRect(-hw, -hh, w, h);
        if (this.strokeWidth > 0) {
          this._applyStroke(ctx);
          ctx.strokeRect(-hw, -hh, w, h);
        }
        break;

      case 'ellipse':
        ctx.beginPath();
        ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
        this._applyFill(ctx); ctx.fill();
        if (this.strokeWidth > 0) { this._applyStroke(ctx); ctx.stroke(); }
        break;

      case 'triangle':
        ctx.beginPath();
        ctx.moveTo(0, -hh);
        ctx.lineTo(hw, hh);
        ctx.lineTo(-hw, hh);
        ctx.closePath();
        this._applyFill(ctx); ctx.fill();
        if (this.strokeWidth > 0) { this._applyStroke(ctx); ctx.stroke(); }
        break;

      case 'line':
        ctx.beginPath();
        ctx.moveTo(-hw, 0);
        ctx.lineTo( hw, 0);
        this._applyStroke(ctx);
        ctx.lineWidth = Math.max(this.strokeWidth, 2);
        ctx.stroke();
        break;

      case 'burst':
        this._drawBurst(ctx, hw, hh);
        break;
    }

    ctx.restore();
  }

  _applyFill(ctx) {
    ctx.globalAlpha = this.opacity * this.fillAlpha;
    ctx.fillStyle   = this.fillColor;
  }

  _applyStroke(ctx) {
    ctx.globalAlpha  = this.opacity * this.strokeAlpha;
    ctx.strokeStyle  = this.strokeColor;
    ctx.lineWidth    = this.strokeWidth;
  }

  _drawBurst(ctx, hw, hh) {
    const lines  = this.burstLines;
    const outer  = Math.max(hw, hh);
    const inner  = outer * this.burstInner;
    const step   = (Math.PI * 2) / lines;

    ctx.globalAlpha = this.opacity * this.fillAlpha;
    ctx.fillStyle   = this.fillColor;
    ctx.beginPath();
    for (let i = 0; i < lines; i++) {
      const a1 = step * i - Math.PI / 2;
      const a2 = step * (i + 0.5) - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
      else         ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
      ctx.lineTo(Math.cos(a2) * inner, Math.sin(a2) * inner);
    }
    ctx.closePath();
    ctx.fill();
  }
}

window.ShapeObject = ShapeObject;
