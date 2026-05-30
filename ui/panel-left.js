/**
 * ui/panel-left.js
 * 左パネル：選択オブジェクトの詳細編集
 */

class PanelLeft {
  constructor(canvasManager) {
    this.cm  = canvasManager;
    this.el  = document.getElementById('panelLeft');
  }

  render(obj) {
    this.el.innerHTML = '';
    if (!obj) {
      this.el.innerHTML = '<div class="empty-hint">オブジェクトを選択してください</div>';
      return;
    }

    // ── 共通項目 ──
    this._section('基本');
    this._text('名前', obj.name, v => { obj.name = v; this._sync(); });
    this._row2(
      ['X', obj.x, 'number', v => { obj.x = +v; this._sync(); }],
      ['Y', obj.y, 'number', v => { obj.y = +v; this._sync(); }]
    );
    this._row2(
      ['幅', obj.width,  'number', v => { obj.width  = Math.max(1, +v); this._sync(); }],
      ['高さ', obj.height, 'number', v => { obj.height = Math.max(1, +v); this._sync(); }]
    );
    this._num('回転 (°)', obj.rotation, v => { obj.rotation = +v; this._sync(); });
    this._range('不透明度', obj.opacity, 0, 1, 0.01, v => { obj.opacity = +v; this._sync(); });

    // ── タイプ別 ──
    if (obj.type === 'text')  this._textProps(obj);
    if (obj.type === 'shape') this._shapeProps(obj);
    if (obj.type === 'image') this._imageProps(obj);
  }

  _textProps(obj) {
    this._section('テキスト');
    this._textarea('テキスト', obj.text, v => {
      obj.text = v;
      obj.autoSize(this.cm.ctx);
      this._sync();
    });
    this._num('フォントサイズ', obj.fontSize, v => {
      obj.fontSize = Math.max(6, +v);
      obj.autoSize(this.cm.ctx);
      this._sync();
    });
    this._color('文字色', obj.color, v => { obj.color = v; this._sync(); });
    this._alignBtns('揃え', obj.align, v => { obj.align = v; this._sync(); });
    this._toggleBtns(obj);
    this._num('行間 (倍率)', obj.lineHeight, v => { obj.lineHeight = Math.max(0.5, +v); this._sync(); }, 0.1);
  }

  _shapeProps(obj) {
    this._section('図形');
    this._select('種類', obj.shape,
      [['rect','四角形'],['ellipse','円'],['triangle','三角形'],['line','線'],['burst','集中線']],
      v => { obj.shape = v; this._sync(); this.render(obj); }
    );
    if (obj.shape !== 'line') {
      this._color('塗りつぶし色', obj.fillColor, v => { obj.fillColor = v; this._sync(); });
      this._range('塗りつぶし透明度', obj.fillAlpha, 0, 1, 0.01, v => { obj.fillAlpha = +v; this._sync(); });
    }
    this._color('線の色', obj.strokeColor, v => { obj.strokeColor = v; this._sync(); });
    this._num('線の太さ', obj.strokeWidth, v => { obj.strokeWidth = Math.max(0, +v); this._sync(); });
    if (obj.shape === 'burst') {
      this._num('線の本数', obj.burstLines, v => { obj.burstLines = Math.max(3, +v); this._sync(); });
      this._range('内径比率', obj.burstInner, 0, 0.99, 0.01, v => { obj.burstInner = +v; this._sync(); });
    }
  }

  _imageProps(obj) {
    this._section('画像');
    const btn = document.createElement('button');
    btn.className   = 'prop-btn';
    btn.textContent = '画像を差し替え';
    btn.onclick = () => {
      const input = document.createElement('input');
      input.type   = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) obj.loadFromFile(file).then(() => this._sync());
      };
      input.click();
    };
    this.el.appendChild(btn);
  }

  // ── ヘルパー ──────────────────────────────────────

  _section(label) {
    const h = document.createElement('div');
    h.className   = 'prop-section';
    h.textContent = label;
    this.el.appendChild(h);
  }

  _text(label, value, onChange) {
    const row = this._makeRow(label);
    const inp = document.createElement('input');
    inp.type  = 'text';
    inp.value = value;
    inp.addEventListener('change', () => onChange(inp.value));
    row.appendChild(inp);
    this.el.appendChild(row);
  }

  _textarea(label, value, onChange) {
    const row  = this._makeRow(label);
    const ta   = document.createElement('textarea');
    ta.value   = value;
    ta.rows    = 3;
    ta.addEventListener('input', () => onChange(ta.value));
    row.appendChild(ta);
    this.el.appendChild(row);
  }

  _num(label, value, onChange, step = 1) {
    const row = this._makeRow(label);
    const inp = document.createElement('input');
    inp.type  = 'number';
    inp.value = value;
    inp.step  = step;
    inp.addEventListener('input', () => onChange(inp.value));
    row.appendChild(inp);
    this.el.appendChild(row);
  }

  _row2(...cols) {
    const wrap = document.createElement('div');
    wrap.className = 'prop-row2';
    cols.forEach(([label, value, type, onChange]) => {
      const g   = document.createElement('div');
      g.className = 'prop-group';
      const lbl = document.createElement('label');
      lbl.textContent = label;
      const inp = document.createElement('input');
      inp.type  = type;
      inp.value = value;
      inp.addEventListener('input', () => onChange(inp.value));
      g.appendChild(lbl);
      g.appendChild(inp);
      wrap.appendChild(g);
    });
    this.el.appendChild(wrap);
  }

  _range(label, value, min, max, step, onChange) {
    const row  = this._makeRow(label);
    const wrap = document.createElement('div');
    wrap.className = 'range-wrap';
    const inp  = document.createElement('input');
    inp.type   = 'range';
    inp.min    = min; inp.max = max; inp.step = step;
    inp.value  = value;
    const span = document.createElement('span');
    span.textContent = parseFloat(value).toFixed(2);
    inp.addEventListener('input', () => {
      span.textContent = parseFloat(inp.value).toFixed(2);
      onChange(inp.value);
    });
    wrap.appendChild(inp);
    wrap.appendChild(span);
    row.appendChild(wrap);
    this.el.appendChild(row);
  }

  _color(label, value, onChange) {
    const row = this._makeRow(label);
    const inp = document.createElement('input');
    inp.type  = 'color';
    inp.value = value;
    inp.addEventListener('input', () => onChange(inp.value));
    row.appendChild(inp);
    this.el.appendChild(row);
  }

  _select(label, value, options, onChange) {
    const row = this._makeRow(label);
    const sel = document.createElement('select');
    options.forEach(([v, t]) => {
      const o = document.createElement('option');
      o.value = v; o.textContent = t;
      if (v === value) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => onChange(sel.value));
    row.appendChild(sel);
    this.el.appendChild(row);
  }

  _alignBtns(label, current, onChange) {
    const row  = this._makeRow(label);
    const wrap = document.createElement('div');
    wrap.className = 'align-group';
    [['left','左'],['center','中央'],['right','右']].forEach(([v, t]) => {
      const btn = document.createElement('button');
      btn.className   = 'align-btn' + (v === current ? ' active' : '');
      btn.textContent = t;
      btn.onclick = () => {
        wrap.querySelectorAll('.align-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        onChange(v);
      };
      wrap.appendChild(btn);
    });
    row.appendChild(wrap);
    this.el.appendChild(row);
  }

  _toggleBtns(obj) {
    const row  = this._makeRow('スタイル');
    const wrap = document.createElement('div');
    wrap.className = 'align-group';
    const make = (label, key) => {
      const btn = document.createElement('button');
      btn.className   = 'align-btn' + (obj[key] ? ' active' : '');
      btn.textContent = label;
      btn.onclick = () => {
        obj[key] = !obj[key];
        btn.classList.toggle('active', obj[key]);
        this._sync();
      };
      wrap.appendChild(btn);
    };
    make('B', 'fontBold');
    make('I', 'fontItalic');
    row.appendChild(wrap);
    this.el.appendChild(row);
  }

  _makeRow(label) {
    const row = document.createElement('div');
    row.className = 'prop-row';
    const lbl = document.createElement('label');
    lbl.textContent = label;
    row.appendChild(lbl);
    return row;
  }

  _sync() {
    this.cm.render();
    if (this.cm.onChange) this.cm.onChange('commit');
  }
}

window.PanelLeft = PanelLeft;
