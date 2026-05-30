/**
 * core/history.js
 * Undo / Redo 管理
 * Ctrl+Z / Ctrl+Shift+Z で動作
 */

class History {
  constructor(getState, setState) {
    this.getState  = getState;   // () => 現在の状態をシリアライズして返す関数
    this.setState  = setState;   // (state) => 状態を復元する関数
    this.stack     = [];
    this.index     = -1;
    this.MAX       = 50;

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) this.redo();
        else            this.undo();
      }
    });
  }

  // 現在の状態をスタックに積む
  push() {
    // 現在位置より先のものを破棄
    this.stack = this.stack.slice(0, this.index + 1);
    this.stack.push(this.getState());
    if (this.stack.length > this.MAX) this.stack.shift();
    this.index = this.stack.length - 1;
    this._updateUI();
  }

  undo() {
    if (this.index <= 0) return;
    this.index--;
    this.setState(this.stack[this.index]);
    this._updateUI();
  }

  redo() {
    if (this.index >= this.stack.length - 1) return;
    this.index++;
    this.setState(this.stack[this.index]);
    this._updateUI();
  }

  canUndo() { return this.index > 0; }
  canRedo() { return this.index < this.stack.length - 1; }

  _updateUI() {
    const u = document.getElementById('btnUndo');
    const r = document.getElementById('btnRedo');
    if (u) u.disabled = !this.canUndo();
    if (r) r.disabled = !this.canRedo();
  }
}

window.History = History;
