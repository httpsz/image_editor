/**
 * objects/image.js
 * 画像オブジェクト
 */

class ImageObject extends BaseObject {
  constructor() {
    super('image');
    this._img    = null;   // HTMLImageElement
    this.src     = '';
    this.width   = 200;
    this.height  = 200;
    this.name    = '画像_' + this.id;
    this.fit     = 'fill'; // fill / contain / cover
  }

  loadFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          this._img   = img;
          this.src    = e.target.result;
          this.width  = img.naturalWidth;
          this.height = img.naturalHeight;
          this.name   = file.name;
          resolve(this);
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  loadFromSrc(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this._img   = img;
        this.src    = src;
        this.width  = img.naturalWidth;
        this.height = img.naturalHeight;
        resolve(this);
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  draw(ctx) {
    if (!this._img) return;
    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.rotate(this.rotation * Math.PI / 180);
    ctx.globalAlpha = this.opacity;
    ctx.drawImage(this._img, -this.width / 2, -this.height / 2, this.width, this.height);
    ctx.restore();
  }

  // clone時に画像を復元
  restoreImage() {
    if (this.src && !this._img) {
      const img = new Image();
      img.src = this.src;
      this._img = img;
    }
  }
}

window.ImageObject = ImageObject;
