/**
 * core/canvas.js
 * キャンバス描画・ドラッグ/リサイズ/回転 ハンドル管理
 */

const HANDLE_RADIUS = 6;
const HANDLE_KEYS   = ['nw','n','ne','e','se','s','sw','w','rotate'];

class CanvasManager {
  constructor(canvasEl) {
    this.el       = canvasEl;
    this.ctx      = canvasEl.getContext('2d');
    this.objects  = [];         // BaseObject[]
    this.selected = null;
    this.bgColor  = null;       // null = 透過

    // ドラッグ状態
    this._drag    = null;       // { mode, startX, startY, origObj }

    this.el.addEventListener('mousedown',  e => this._onMouseDown(e));
    this.el.addEventListener('mousemove',  e => this._onMouseMove(e));
    this.el.addEventListener('mouseup',    e => this._onMouseUp(e));
    this.el.addEventListener('contextmenu',e => { e.preventDefault(); this._onContextMenu(e); });

    // ドロップ（画像）
    this.el.addEventListener('dragover',  e => e.preventDefault());
    this.el.addEventListener('drop',      e => this._onDrop(e));

    // コールバック
    this.onChange         = null;  // 状態変更時
    this.onSelect         = null;  // 選択変更時
    this.onContextRequest = null;  // 右クリックメニュー
  }

  // ── 描画 ──────────────────────────────────────────
  render() {
    const ctx = this.ctx;
    const W   = this.el.width;
    const H   = this.el.height;
    ctx.clearRect(0, 0, W, H);

    if (this.bgColor) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, W, H);
    }

    // 下から描画
    for (const obj of this.objects) {
      if (!obj.visible) continue;
      obj.draw(ctx);
    }

    // 選択ハンドル
    if (this.selected) this._drawHandles(ctx, this.selected);
  }

  _drawHandles(ctx, obj) {
    const handles = obj.getHandles();
    const cos = Math.cos(obj.rotation * Math.PI / 180);
    const sin = Math.sin(obj.rotation * Math.PI / 180);

    // バウンディング枠
    ctx.save();
    ctx.strokeStyle = '#4a90d9';
    ctx.lineWidth   = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.translate(obj.cx, obj.cy);
    ctx.rotate(obj.rotation * Math.PI / 180);
    ctx.strokeRect(-obj.width / 2, -obj.height / 2, obj.width, obj.height);
    ctx.restore();

    // 回転ハンドル線
    ctx.save();
    ctx.strokeStyle = '#4a90d9';
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.moveTo(handles.n.x, handles.n.y);
    ctx.lineTo(handles.rotate.x, handles.rotate.y);
    ctx.stroke();
    ctx.restore();

    // ハンドル点
    for (const key of HANDLE_KEYS) {
      const h = handles[key];
      ctx.beginPath();
      ctx.arc(h.x, h.y, HANDLE_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle   = key === 'rotate' ? '#e8ff47' : '#ffffff';
      ctx.strokeStyle = '#4a90d9';
      ctx.lineWidth   = 1.5;
      ctx.fill();
      ctx.stroke();
    }
  }

  // ── マウスイベント ────────────────────────────────
  _pos(e) {
    const r  = this.el.getBoundingClientRect();
    const sx = this.el.width  / r.width;
    const sy = this.el.height / r.height;
    return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy };
  }

  _onMouseDown(e) {
    if (e.button !== 0) return;
    const p = this._pos(e);

    // ハンドルヒットテスト
    if (this.selected) {
      const handles = this.selected.getHandles();
      for (const key of HANDLE_KEYS) {
        const h = handles[key];
        if (Math.hypot(p.x - h.x, p.y - h.y) <= HANDLE_RADIUS + 2) {
          this._drag = {
            mode:    key === 'rotate' ? 'rotate' : 'resize',
            handle:  key,
            startX:  p.x,
            startY:  p.y,
            origObj: { x: this.selected.x, y: this.selected.y,
                       width: this.selected.width, height: this.selected.height,
                       rotation: this.selected.rotation,
                       cx: this.selected.cx, cy: this.selected.cy },
          };
          return;
        }
      }
      // 選択オブジェクト内ヒット → 移動
      if (this.selected.hitTest(p.x, p.y)) {
        this._drag = {
          mode:   'move',
          startX: p.x,
          startY: p.y,
          origX:  this.selected.x,
          origY:  this.selected.y,
        };
        return;
      }
    }

    // 新たなオブジェクト選択（上から）
    let hit = null;
    for (let i = this.objects.length - 1; i >= 0; i--) {
      if (this.objects[i].visible && this.objects[i].hitTest(p.x, p.y)) {
        hit = this.objects[i];
        break;
      }
    }
    this.select(hit);
    if (hit) {
      this._drag = {
        mode:   'move',
        startX: p.x,
        startY: p.y,
        origX:  hit.x,
        origY:  hit.y,
      };
    }
  }

  _onMouseMove(e) {
    if (!this._drag || !this.selected) return;
    const p   = this._pos(e);
    const obj = this.selected;
    const d   = this._drag;

    if (d.mode === 'move') {
      obj.x = d.origX + (p.x - d.startX);
      obj.y = d.origY + (p.y - d.startY);

    } else if (d.mode === 'rotate') {
      const angle = Math.atan2(p.y - d.origObj.cy, p.x - d.origObj.cx);
      obj.rotation = (angle * 180 / Math.PI) + 90;

    } else if (d.mode === 'resize') {
      this._applyResize(obj, d, p);
    }

    this.render();
    if (this.onChange) this.onChange('move');
  }

  _onMouseUp(e) {
    if (this._drag) {
      if (this.onChange) this.onChange('commit');
      this._drag = null;
    }
  }

  _applyResize(obj, d, p) {
    const cos  = Math.cos(-obj.rotation * Math.PI / 180);
    const sin  = Math.sin(-obj.rotation * Math.PI / 180);
    const dx   = p.x - d.startX;
    const dy   = p.y - d.startY;
    const ldx  = cos * dx - sin * dy;
    const ldy  = sin * dx + cos * dy;
    const o    = d.origObj;
    const key  = d.handle;

    let nx = o.x, ny = o.y, nw = o.width, nh = o.height;

    if (key.includes('e')) { nw = Math.max(10, o.width  + ldx); }
    if (key.includes('s')) { nh = Math.max(10, o.height + ldy); }
    if (key.includes('w')) { nx = o.x + ldx; nw = Math.max(10, o.width - ldx); }
    if (key.includes('n')) { ny = o.y + ldy; nh = Math.max(10, o.height - ldy); }

    obj.x = nx; obj.y = ny; obj.width = nw; obj.height = nh;
  }

  _onContextMenu(e) {
    const p   = this._pos(e);
    let hit   = null;
    for (let i = this.objects.length - 1; i >= 0; i--) {
      if (this.objects[i].visible && this.objects[i].hitTest(p.x, p.y)) {
        hit = this.objects[i];
        break;
      }
    }
    if (this.onContextRequest) this.onContextRequest(e, hit);
  }

  _onDrop(e) {
    e.preventDefault();
    const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
    files.forEach(file => {
      const obj = new ImageObject();
      obj.loadFromFile(file).then(() => {
        const p = this._pos(e);
        obj.x = p.x - obj.width  / 2;
        obj.y = p.y - obj.height / 2;
        this.add(obj);
        this.select(obj);
      });
    });
  }

  // ── オブジェクト操作 ──────────────────────────────
  add(obj) {
    this.objects.push(obj);
    this.render();
    if (this.onChange) this.onChange('commit');
  }

  remove(obj) {
    this.objects = this.objects.filter(o => o !== obj);
    if (this.selected === obj) this.select(null);
    this.render();
    if (this.onChange) this.onChange('commit');
  }

  select(obj) {
    this.selected = obj;
    this.render();
    if (this.onSelect) this.onSelect(obj);
  }

  bringForward(obj) {
    const i = this.objects.indexOf(obj);
    if (i < this.objects.length - 1) {
      [this.objects[i], this.objects[i+1]] = [this.objects[i+1], this.objects[i]];
      this.render();
      if (this.onChange) this.onChange('commit');
    }
  }

  sendBackward(obj) {
    const i = this.objects.indexOf(obj);
    if (i > 0) {
      [this.objects[i], this.objects[i-1]] = [this.objects[i-1], this.objects[i]];
      this.render();
      if (this.onChange) this.onChange('commit');
    }
  }

  bringToFront(obj) {
    this.objects = this.objects.filter(o => o !== obj);
    this.objects.push(obj);
    this.render();
    if (this.onChange) this.onChange('commit');
  }

  sendToBack(obj) {
    this.objects = this.objects.filter(o => o !== obj);
    this.objects.unshift(obj);
    this.render();
    if (this.onChange) this.onChange('commit');
  }

  // ── キャンバス設定 ──────────────────────────────
  resize(w, h) {
    this.el.width  = w;
    this.el.height = h;
    this.render();
  }

  // ── シリアライズ（Undo用） ──────────────────────
  serialize() {
    return {
      width:   this.el.width,
      height:  this.el.height,
      bgColor: this.bgColor,
      objects: this.objects.map(o => {
        const data = JSON.parse(JSON.stringify(o));
        data._type = o.constructor.name;
        if (o.type === 'image') data._src = o.src;
        return data;
      }),
      selectedId: this.selected ? this.selected.id : null,
    };
  }

  deserialize(state) {
    this.el.width  = state.width;
    this.el.height = state.height;
    this.bgColor   = state.bgColor;
    this.objects   = state.objects.map(data => {
      let obj;
      if (data._type === 'TextObject')  obj = new TextObject();
      else if (data._type === 'ShapeObject') obj = new ShapeObject();
      else { obj = new ImageObject(); }
      Object.assign(obj, data);
      if (obj.type === 'image') obj.restoreImage();
      return obj;
    });
    this.selected = this.objects.find(o => o.id === state.selectedId) || null;
    this.render();
    if (this.onSelect) this.onSelect(this.selected);
  }

  // PNG書き出し
  exportPNG() {
    return this.el.toDataURL('image/png');
  }

  // クリップボードコピー
  async copyToClipboard() {
    return new Promise((resolve, reject) => {
      this.el.toBlob(async blob => {
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          resolve();
        } catch(e) { reject(e); }
      });
    });
  }
}

window.CanvasManager = CanvasManager;
