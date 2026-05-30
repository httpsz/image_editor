/**
 * objects/text.js
 * テキストオブジェクト
 */

class TextObject extends BaseObject {
  constructor() {
    super('text');
    this.text       = 'テキスト';
    this.fontSize   = 36;
    this.fontFamily = 'sans-serif';
    this.fontBold   = false;
    this.fontItalic = false;
    this.color      = '#ffffff';
    this.align      = 'left';    // left / center / right
    this.lineHeight = 1.3;
    this.width      = 200;
    this.height     = 60;
    this.name       = 'テキスト_' + this.id;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.rotate(this.rotation * Math.PI / 180);
    ctx.globalAlpha = this.opacity;

    const fontStyle  = this.fontItalic ? 'italic ' : '';
    const fontWeight = this.fontBold   ? 'bold '   : '';
    ctx.font = `${fontStyle}${fontWeight}${this.fontSize}px ${this.fontFamily}`;
    ctx.fillStyle   = this.color;
    ctx.textBaseline = 'top';
    ctx.textAlign    = this.align;

    const lh    = this.fontSize * this.lineHeight;
    const lines = this.text.split('\n');
    const ox    = this.align === 'center' ? 0 : this.align === 'right' ? this.width / 2 : -this.width / 2;

    lines.forEach((line, i) => {
      ctx.fillText(line, ox, -this.height / 2 + i * lh);
    });

    ctx.restore();
  }

  // テキストに合わせてwidthとheightを自動調整
  autoSize(ctx) {
    const fontStyle  = this.fontItalic ? 'italic ' : '';
    const fontWeight = this.fontBold   ? 'bold '   : '';
    ctx.font = `${fontStyle}${fontWeight}${this.fontSize}px ${this.fontFamily}`;
    const lines  = this.text.split('\n');
    const lh     = this.fontSize * this.lineHeight;
    let maxW = 0;
    lines.forEach(l => { const w = ctx.measureText(l).width; if (w > maxW) maxW = w; });
    this.width  = Math.max(maxW, 10);
    this.height = Math.max(lh * lines.length, 10);
  }
}

window.TextObject = TextObject;
