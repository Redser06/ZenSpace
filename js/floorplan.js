/* 2D Interactive Floorplan Editor Module */

export class FloorplanEditor {
  constructor(canvasId, onChangeCallback) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.onChangeCallback = onChangeCallback;

    // Room metrics (in meters)
    this.roomWidthM = 3.8;
    this.roomHeightM = 3.2;
    this.scale = 100; // 100 pixels per meter

    // Items array
    this.items = [
      { id: 'item-desk', type: 'desk', label: 'Standing Desk', x: 1.2, y: 0.5, w: 1.6, h: 0.8, color: '#d4a373', rotation: 0 },
      { id: 'item-chair', type: 'chair', label: 'Ergonomic Chair', x: 1.7, y: 1.55, w: 0.65, h: 0.65, color: '#a855f7', rotation: 0 },
      { id: 'item-dogbed', type: 'dogbed', label: 'Dog Bed (Dog Nook)', x: 0.4, y: 0.6, w: 0.75, h: 0.75, color: '#10b981', rotation: 0 },
      { id: 'item-window', type: 'window', label: 'Window', x: 1.4, y: 0.05, w: 1.2, h: 0.15, color: '#06b6d4', rotation: 0 },
      { id: 'item-door', type: 'door', label: 'Room Door', x: 3.2, y: 2.2, w: 0.8, h: 0.15, color: '#f59e0b', rotation: 0 }
    ];

    this.selectedItem = null;
    this.isDragging = false;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;

    this.initCanvas();
    this.bindEvents();
    this.render();
  }

  initCanvas() {
    this.canvas.width = this.canvas.parentElement.clientWidth || 800;
    this.canvas.height = 540;
    // Calculate dynamic scale to fit room inside canvas with margin
    const margin = 40;
    const scaleX = (this.canvas.width - margin * 2) / this.roomWidthM;
    const scaleY = (this.canvas.height - margin * 2) / this.roomHeightM;
    this.scale = Math.min(scaleX, scaleY);
    this.originX = (this.canvas.width - this.roomWidthM * this.scale) / 2;
    this.originY = (this.canvas.height - this.roomHeightM * this.scale) / 2;
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.initCanvas();
      this.render();
    });

    this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('mouseup', () => this.onMouseUp());
    this.canvas.addEventListener('mouseleave', () => this.onMouseUp());
  }

  getMousePos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    return {
      x: (px - this.originX) / this.scale,
      y: (py - this.originY) / this.scale
    };
  }

  onMouseDown(e) {
    const pos = this.getMousePos(e);
    // Find clicked item (reverse order for top-most)
    this.selectedItem = null;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      if (pos.x >= item.x && pos.x <= item.x + item.w &&
          pos.y >= item.y && pos.y <= item.y + item.h) {
        this.selectedItem = item;
        this.isDragging = true;
        this.dragOffsetX = pos.x - item.x;
        this.dragOffsetY = pos.y - item.y;
        break;
      }
    }
    this.render();
    this.notifyChange();
  }

  setRoomDimensions(width, height) {
    this.roomWidthM = Math.max(2.0, Math.min(10.0, parseFloat(width) || 3.8));
    this.roomHeightM = Math.max(2.0, Math.min(10.0, parseFloat(height) || 3.2));

    // Clamp existing items to stay inside new boundaries
    this.items.forEach(item => {
      item.x = Math.max(0, Math.min(this.roomWidthM - item.w, item.x));
      item.y = Math.max(0, Math.min(this.roomHeightM - item.h, item.y));
    });

    this.initCanvas();
    this.render();
    this.notifyChange();
  }

  attachSelectedToWall(wall) {
    if (!this.selectedItem) return;
    const item = this.selectedItem;

    if (wall === 'top') {
      item.x = Math.min(this.roomWidthM - item.w, Math.max(0, (this.roomWidthM - item.w) / 2));
      item.y = 0;
      if (item.w < item.h) { const tmp = item.w; item.w = item.h; item.h = tmp; }
    } else if (wall === 'bottom') {
      item.x = Math.min(this.roomWidthM - item.w, Math.max(0, (this.roomWidthM - item.w) / 2));
      item.y = this.roomHeightM - item.h;
      if (item.w < item.h) { const tmp = item.w; item.w = item.h; item.h = tmp; }
    } else if (wall === 'left') {
      item.x = 0;
      item.y = Math.min(this.roomHeightM - item.h, Math.max(0, (this.roomHeightM - item.h) / 2));
      if (item.w > item.h) { const tmp = item.w; item.w = item.h; item.h = tmp; }
    } else if (wall === 'right') {
      item.x = this.roomWidthM - item.w;
      item.y = Math.min(this.roomHeightM - item.h, Math.max(0, (this.roomHeightM - item.h) / 2));
      if (item.w > item.h) { const tmp = item.w; item.w = item.h; item.h = tmp; }
    }

    this.render();
    this.notifyChange();
  }

  onMouseMove(e) {
    if (!this.isDragging || !this.selectedItem) return;
    const pos = this.getMousePos(e);
    let newX = pos.x - this.dragOffsetX;
    let newY = pos.y - this.dragOffsetY;

    // Snap to grid (0.05m = 5cm resolution)
    const gridSize = 0.05;
    newX = Math.round(newX / gridSize) * gridSize;
    newY = Math.round(newY / gridSize) * gridSize;

    // Wall-snapping for doors and windows
    if (this.selectedItem.type === 'door' || this.selectedItem.type === 'window') {
      const snapThreshold = 0.35; // meters near wall
      if (newY <= snapThreshold) {
        newY = 0; // Top wall
      } else if (newY >= this.roomHeightM - this.selectedItem.h - snapThreshold) {
        newY = this.roomHeightM - this.selectedItem.h; // Bottom wall
      } else if (newX <= snapThreshold) {
        newX = 0; // Left wall
      } else if (newX >= this.roomWidthM - this.selectedItem.w - snapThreshold) {
        newX = this.roomWidthM - this.selectedItem.w; // Right wall
      }
    }

    // Clamp inside room walls
    newX = Math.max(0, Math.min(this.roomWidthM - this.selectedItem.w, newX));
    newY = Math.max(0, Math.min(this.roomHeightM - this.selectedItem.h, newY));

    this.selectedItem.x = newX;
    this.selectedItem.y = newY;
    this.render();
    this.notifyChange();
  }

  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Draw Grid Lines
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    this.ctx.lineWidth = 1;
    const step = 0.5 * this.scale; // 0.5m grid

    for (let x = this.originX; x <= this.originX + this.roomWidthM * this.scale; x += step) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, this.originY);
      this.ctx.lineTo(x, this.originY + this.roomHeightM * this.scale);
      this.ctx.stroke();
    }
    for (let y = this.originY; y <= this.originY + this.roomHeightM * this.scale; y += step) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.originX, y);
      this.ctx.lineTo(this.originX + this.roomWidthM * this.scale, y);
      this.ctx.stroke();
    }

    // 2. Draw Room Outer Walls
    this.ctx.strokeStyle = '#a855f7';
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(
      this.originX,
      this.originY,
      this.roomWidthM * this.scale,
      this.roomHeightM * this.scale
    );

    // 3. Draw Clearance Radius Overlay for Chair & Dog Bed
    const desk = this.items.find(i => i.type === 'desk');
    const dogbed = this.items.find(i => i.type === 'dogbed');
    if (desk) {
      // Draw chair pull-out zone
      this.ctx.fillStyle = 'rgba(168, 85, 247, 0.08)';
      this.ctx.fillRect(
        this.originX + desk.x * this.scale,
        this.originY + (desk.y + desk.h) * this.scale,
        desk.w * this.scale,
        0.8 * this.scale
      );
      this.ctx.strokeStyle = 'rgba(168, 85, 247, 0.3)';
      this.ctx.setLineDash([4, 4]);
      this.ctx.strokeRect(
        this.originX + desk.x * this.scale,
        this.originY + (desk.y + desk.h) * this.scale,
        desk.w * this.scale,
        0.8 * this.scale
      );
      this.ctx.setLineDash([]);
    }

    if (dogbed) {
      // Draw Dog Safe Zone indicator
      this.ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      this.ctx.beginPath();
      this.ctx.arc(
        this.originX + (dogbed.x + dogbed.w / 2) * this.scale,
        this.originY + (dogbed.y + dogbed.h / 2) * this.scale,
        (dogbed.w / 2 + 0.25) * this.scale,
        0, Math.PI * 2
      );
      this.ctx.fill();
    }

    // 4. Draw Items
    this.items.forEach(item => {
      const isSel = this.selectedItem && this.selectedItem.id === item.id;
      const ix = this.originX + item.x * this.scale;
      const iy = this.originY + item.y * this.scale;
      const iw = item.w * this.scale;
      const ih = item.h * this.scale;

      this.ctx.fillStyle = isSel ? 'rgba(168, 85, 247, 0.4)' : item.color + '33';
      this.ctx.strokeStyle = isSel ? '#06b6d4' : item.color;
      this.ctx.lineWidth = isSel ? 3 : 2;

      this.ctx.fillRect(ix, iy, iw, ih);
      this.ctx.strokeRect(ix, iy, iw, ih);

      // Architectural elements: Door swing arc & Window frame lines
      if (item.type === 'door') {
        this.ctx.strokeStyle = '#f59e0b';
        this.ctx.setLineDash([3, 3]);
        this.ctx.beginPath();
        this.ctx.arc(ix, iy + ih, Math.max(iw, ih), -Math.PI / 2, 0);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
      } else if (item.type === 'window') {
        this.ctx.strokeStyle = '#06b6d4';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        if (iw > ih) {
          this.ctx.moveTo(ix, iy + ih / 2);
          this.ctx.lineTo(ix + iw, iy + ih / 2);
        } else {
          this.ctx.moveTo(ix + iw / 2, iy);
          this.ctx.lineTo(ix + iw / 2, iy + ih);
        }
        this.ctx.stroke();
      }

      // Icon & Label inside item
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = '600 12px "Plus Jakarta Sans"';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(item.label, ix + iw / 2, iy + ih / 2);
    });

    // 5. Dimension Markers
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    this.ctx.font = '600 12px "Plus Jakarta Sans"';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`${this.roomWidthM.toFixed(1)}m (Width)`, this.originX + (this.roomWidthM * this.scale) / 2, this.originY - 12);
    this.ctx.save();
    this.ctx.translate(this.originX - 14, this.originY + (this.roomHeightM * this.scale) / 2);
    this.ctx.rotate(-Math.PI / 2);
    this.ctx.fillText(`${this.roomHeightM.toFixed(1)}m (Depth)`, 0, 0);
    this.ctx.restore();
  }

  notifyChange() {
    if (this.onChangeCallback) {
      this.onChangeCallback(this.calculateClearances(), this.items);
    }
  }

  getData() {
    return {
      roomWidth: this.roomWidthM,
      roomHeight: this.roomHeightM,
      items: this.items
    };
  }
}
