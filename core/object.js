/**
 * core/object.js
 * 全オブジェクト共通の基底クラス
 */

let _nextId = 1;

class BaseObject {
  constructor(type) {
    this.id       = _nextId++;
    this.type     = type;
    this.x        = 0;
    this.y        = 0;
    this.width    = 100;
    this.height   = 100;
    this.rotation = 0;
    this.opacity  = 1;
    this.visible  = true;
    this.locked   = false;
    this.name     = type + '_' + this.id;
  }

  get cx() { return this.x + this.width  / 2; }
  get cy() { return this.y + this.height / 2; }

  hitTest(px, py) {
    const cos = Math.cos(-this.rotation * Math.PI / 180);
    const sin = Math.sin(-this.rotation * Math.PI / 180);
    const dx  = px - this.cx;
    const dy  = py - this.cy;
    const lx  = cos * dx - sin * dy;
    const ly  = sin * dx + cos * dy;
    return Math.abs(lx) <= this.width / 2 && Math.abs(ly) <= this.height / 2;
  }

  getHandles() {
    const hw = this.width  / 2;
    const hh = this.height / 2;
    const cos = Math.cos(this.rotation * Math.PI / 180);
    const sin = Math.sin(this.rotation * Math.PI / 180);
    const rotate = (lx, ly) => ({
      x: this.cx + cos * lx - sin * ly,
      y: this.cy + sin * lx + cos * ly,
    });
    return {
      nw:     rotate(-hw, -hh),
      n:      rotate(  0, -hh),
      ne:     rotate( hw, -hh),
      e:      rotate( hw,   0),
      se:     rotate( hw,  hh),
      s:      rotate(  0,  hh),
      sw:     rotate(-hw,  hh),
      w:      rotate(-hw,   0),
      rotate: rotate(  0, -hh - 24),
    };
  }

  draw(ctx) {}

  clone() {
    return Object.assign(Object.create(Object.getPrototypeOf(this)), JSON.parse(JSON.stringify(this)));
  }
}

window.BaseObject = BaseObject;
