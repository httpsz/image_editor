/**
 * ui/toolbar.js
 * 上部ツールバー：オブジェクト追加・キャンバス設定
 */

class Toolbar {
  constructor(canvasManager, panelLeft, panelRight) {
    this.cm = canvasManager;
    this.pl = panelLeft;
    this.pr = panelRight;
  }

  addText() {
    const obj = new TextObject();
    obj.x = this.cm.el.width  / 2 - obj.width  / 2;
    obj.y = this.cm.el.height / 2 - obj.height / 2;
    obj.autoSize(this.cm.ctx);
    this.cm.add(obj);
    this.cm.select(obj);
    this.pl.render(obj);
    this.pr.render();
  }

  addShape() {
    const obj = new ShapeObject();
    obj.x = this.cm.el.width  / 2 - obj.width  / 2;
    obj.y = this.cm.el.height / 2 - obj.height / 2;
    this.cm.add(obj);
    this.cm.select(obj);
    this.pl.render(obj);
    this.pr.render();
  }

  addImage() {
    const input = document.createElement('input');
    input.type  = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const obj = new ImageObject();
      obj.loadFromFile(file).then(() => {
        // キャンバスに収まるようスケール
        const maxW = this.cm.el.width  * 0.8;
        const maxH = this.cm.el.height * 0.8;
        if (obj.width > maxW || obj.height > maxH) {
          const scale = Math.min(maxW / obj.width, maxH / obj.height);
          obj.width  *= scale;
          obj.height *= scale;
        }
        obj.x = this.cm.el.width  / 2 - obj.width  / 2;
        obj.y = this.cm.el.height / 2 - obj.height / 2;
        this.cm.add(obj);
        this.cm.select(obj);
        this.pl.render(obj);
        this.pr.render();
      });
    };
    input.click();
  }

  // PNG DL
  downloadPNG() {
    const link = document.createElement('a');
    link.download = 'canvas.png';
    link.href = this.cm.exportPNG();
    link.click();
  }

  // クリップボード
  async copyImage() {
    try {
      await this.cm.copyToClipboard();
      this._toast('クリップボードにコピーしました');
    } catch(e) {
      this._toast('コピー失敗（HTTPSが必要な場合があります）');
    }
  }

  _toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2000);
  }
}

window.Toolbar = Toolbar;
