/**
 * ui/panel-right.js
 * 右パネル：オブジェクト一覧
 */

class PanelRight {
  constructor(canvasManager) {
    this.cm  = canvasManager;
    this.el  = document.getElementById('panelRight');
  }

  render() {
    const cm      = this.cm;
    const objects = [...cm.objects].reverse(); // 上が最前面
    this.el.innerHTML = '';

    if (objects.length === 0) {
      this.el.innerHTML = '<div class="empty-hint">オブジェクトなし</div>';
      return;
    }

    objects.forEach(obj => {
      const row = document.createElement('div');
      row.className = 'obj-row' + (cm.selected === obj ? ' active' : '');
      row.dataset.id = obj.id;

      // アイコン
      const icon = document.createElement('span');
      icon.className = 'obj-icon';
      icon.textContent = obj.type === 'text' ? 'T' : obj.type === 'shape' ? '◆' : '🖼';
      row.appendChild(icon);

      // 名前
      const name = document.createElement('span');
      name.className = 'obj-name';
      name.textContent = obj.name;
      row.appendChild(name);

      // 表示/非表示トグル
      const vis = document.createElement('button');
      vis.className = 'obj-vis-btn';
      vis.title     = obj.visible ? '非表示にする' : '表示する';
      vis.textContent = obj.visible ? '👁' : '🚫';
      vis.onclick = (e) => {
        e.stopPropagation();
        obj.visible = !obj.visible;
        cm.render();
        this.render();
        if (cm.onChange) cm.onChange('commit');
      };
      row.appendChild(vis);

      // 左クリック → 選択
      row.addEventListener('click', () => {
        cm.select(obj);
        this.render();
      });

      this.el.appendChild(row);
    });
  }
}

window.PanelRight = PanelRight;
