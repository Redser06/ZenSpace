/* 2D Interactive Floorplan Editor Module */

const CHAIR_CLEARANCE_TARGET = 0.85; // meters
const DOG_SAFE_DISTANCE_TARGET = 1.0; // meters

export class FloorplanEditor {
  constructor(canvasId, onChangeCallback, initialItems = []) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) return;
    this.onChangeCallback = onChangeCallback;

    // Room metrics (in meters)
    this.roomWidthM = 3.8;
    this.roomHeightM = 3.2;
    this.scale = 100; // pixels per meter (logical/CSS pixels)
    this.originX = 0;
    this.originY = 0;

    // Items array
    this.items = initialItems.length > 0 ? initialItems : [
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
    const parent = this.canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    const cssWidth = parent.clientWidth || 800;
    const cssHeight = parent.clientHeight || 540;

    this.canvas.width = Math.floor(cssWidth * dpr);
    this.canvas.height = Math.floor(cssHeight * dpr);
    this.canvas.style.width = `${cssWidth}px`;
    this.canvas.style.height = `${cssHeight}px`;

    // Reset transform then scale for high-DPI
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Calculate dynamic scale to fit room inside canvas with margin
    const margin = 40;
    const scaleX = (cssWidth - margin * 2) / this.roomWidthM;
    const scaleY = (cssHeight - margin * 2) / this.roomHeightM;
    this.scale = Math.min(scaleX, scaleY);
    this.originX = (cssWidth - this.roomWidthM * this.scale) / 2;
    this.originY = (cssHeight - this.roomHeightM * this.scale) / 2;
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.initCanvas();
      this.render();
    });

    this.canvas.addEventListener('mousedown', (e) => this.onPointerDown(e, e.clientX, e.clientY));
    this.canvas.addEventListener('mousemove', (e) => this.onPointerMove(e, e.clientX, e.clientY));
    this.canvas.addEventListener('mouseup', () => this.onPointerUp());
    this.canvas.addEventListener('mouseleave', () => this.onPointerUp());

    // Touch support
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        e.preventDefault();
        this.onPointerDown(e, e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });
    this.canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        e.preventDefault();
        this.onPointerMove(e, e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });
    this.canvas.addEventListener('touchend', () => this.onPointerUp());
    this.canvas.addEventListener('touchcancel', () => this.onPointerUp());
  }

  getMousePos(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    return {
      x: (px - this.originX) / this.scale,
      y: (py - this.originY) / this.scale
    };
  }

  onPointerDown(e, clientX, clientY) {
    const pos = this.getMousePos(clientX, clientY);
    // Find clicked item (reverse order for top-most) using rotated hit detection
    this.selectedItem = null;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      if (this.hitTest(item, pos.x, pos.y)) {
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

  onPointerMove(e, clientX, clientY) {
    if (!this.isDragging || !this.selectedItem) return;
    const pos = this.getMousePos(clientX, clientY);
    let newX = pos.x - this.dragOffsetX;
    let newY = pos.y - this.dragOffsetY;

    // Snap to grid (0.05m = 5cm resolution)
    const gridSize = 0.05;
    newX = Math.round(newX / gridSize) * gridSize;
    newY = Math.round(newY / gridSize) * gridSize;

    // Wall-snapping for doors and windows
    if (this.selectedItem.type === 'door' || this.selectedItem.type === 'window') {
      const snapThreshold = 0.35; // meters near wall
      const { w, h } = this.getRotatedDims(this.selectedItem);
      if (newY <= snapThreshold) {
        newY = 0; // Top wall
      } else if (newY >= this.roomHeightM - h - snapThreshold) {
        newY = this.roomHeightM - h; // Bottom wall
      } else if (newX <= snapThreshold) {
        newX = 0; // Left wall
      } else if (newX >= this.roomWidthM - w - snapThreshold) {
        newX = this.roomWidthM - w; // Right wall
      }
    }

    // Clamp inside room walls using rotated dimensions for bounding box
    const { w, h } = this.getRotatedDims(this.selectedItem);
    newX = Math.max(0, Math.min(this.roomWidthM - w, newX));
    newY = Math.max(0, Math.min(this.roomHeightM - h, newY));

    this.selectedItem.x = newX;
    this.selectedItem.y = newY;
    this.render();
    this.notifyChange();
  }

  onPointerUp() {
    this.isDragging = false;
  }

  setRoomDimensions(width, height) {
    this.roomWidthM = Math.max(2.0, Math.min(10.0, parseFloat(width) || 3.8));
    this.roomHeightM = Math.max(2.0, Math.min(10.0, parseFloat(height) || 3.2));

    // Clamp existing items to stay inside new boundaries using rotated dims
    this.items.forEach(item => {
      const { w, h } = this.getRotatedDims(item);
      item.x = Math.max(0, Math.min(this.roomWidthM - w, item.x));
      item.y = Math.max(0, Math.min(this.roomHeightM - h, item.y));
    });

    this.initCanvas();
    this.render();
    this.notifyChange();
  }

  attachSelectedToWall(wall) {
    if (!this.selectedItem) return;
    const item = this.selectedItem;

    // Rotate doors/windows to match wall orientation; other items stay as-is
    if (item.type === 'door' || item.type === 'window') {
      item.rotation = (wall === 'left' || wall === 'right') ? 90 : 0;
    }

    const { w, h } = this.getRotatedDims(item);

    if (wall === 'top') {
      item.x = Math.min(this.roomWidthM - w, Math.max(0, (this.roomWidthM - w) / 2));
      item.y = 0;
    } else if (wall === 'bottom') {
      item.x = Math.min(this.roomWidthM - w, Math.max(0, (this.roomWidthM - w) / 2));
      item.y = this.roomHeightM - h;
    } else if (wall === 'left') {
      item.x = 0;
      item.y = Math.min(this.roomHeightM - h, Math.max(0, (this.roomHeightM - h) / 2));
    } else if (wall === 'right') {
      item.x = this.roomWidthM - w;
      item.y = Math.min(this.roomHeightM - h, Math.max(0, (this.roomHeightM - h) / 2));
    }

    this.render();
    this.notifyChange();
  }

  addItem(type, label, w, h, color) {
    const id = `item-${type}-${Date.now()}`;
    const item = {
      id,
      type,
      label,
      x: Math.max(0, Math.min(this.roomWidthM - w, (this.roomWidthM - w) / 2)),
      y: Math.max(0, Math.min(this.roomHeightM - h, (this.roomHeightM - h) / 2)),
      w,
      h,
      color,
      rotation: 0
    };
    this.items.push(item);
    this.selectedItem = item;
    this.render();
    this.notifyChange();
  }

  rotateSelected() {
    if (!this.selectedItem) return;
    this.selectedItem.rotation = ((this.selectedItem.rotation + 90) % 360);
    // Re-clamp after rotation
    const { w, h } = this.getRotatedDims(this.selectedItem);
    this.selectedItem.x = Math.max(0, Math.min(this.roomWidthM - w, this.selectedItem.x));
    this.selectedItem.y = Math.max(0, Math.min(this.roomHeightM - h, this.selectedItem.y));
    this.render();
    this.notifyChange();
  }

  deleteSelected() {
    if (!this.selectedItem) return;
    this.items = this.items.filter(i => i.id !== this.selectedItem.id);
    this.selectedItem = null;
    this.render();
    this.notifyChange();
  }

  hitTest(item, mx, my) {
    const cx = item.x + item.w / 2;
    const cy = item.y + item.h / 2;
    const rad = (item.rotation * Math.PI) / 180;
    const cos = Math.cos(-rad);
    const sin = Math.sin(-rad);
    const dx = mx - cx;
    const dy = my - cy;
    const localX = dx * cos - dy * sin + item.w / 2;
    const localY = dx * sin + dy * cos + item.h / 2;
    return localX >= 0 && localX <= item.w && localY >= 0 && localY <= item.h;
  }

  getRotatedDims(item) {
    const normalized = ((item.rotation % 360) + 360) % 180;
    if (normalized === 90) {
      return { w: item.h, h: item.w };
    }
    return { w: item.w, h: item.h };
  }

  calculateClearances() {
    const desk = this.items.find(i => i.type === 'desk');
    const chair = this.items.find(i => i.type === 'chair');
    const dogbed = this.items.find(i => i.type === 'dogbed');

    let chairClearance = 0;
    if (desk) {
      // Available depth behind the desk (where chair pulls out)
      chairClearance = Math.max(0, this.roomHeightM - (desk.y + desk.h));
    } else if (chair) {
      chairClearance = Math.max(0, this.roomHeightM - (chair.y + chair.h));
    }

    let dogDistance = 0;
    if (dogbed && desk) {
      const dogCx = dogbed.x + dogbed.w / 2;
      const dogCy = dogbed.y + dogbed.h / 2;
      const deskCx = desk.x + desk.w / 2;
      const deskCy = desk.y + desk.h / 2;
      dogDistance = Math.sqrt((dogCx - deskCx) ** 2 + (dogCy - deskCy) ** 2);
    }

    return {
      chairClearance: Math.round(chairClearance * 100) / 100,
      dogDistance: Math.round(dogDistance * 100) / 100,
      chairClearanceOk: chairClearance >= CHAIR_CLEARANCE_TARGET,
      dogDistanceOk: dogDistance >= DOG_SAFE_DISTANCE_TARGET
    };
  }

  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Draw Grid Lines
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    this.ctx.lineWidth = 1;
    const step = 0.5 * this.scale;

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
    const metrics = this.calculateClearances();
    const desk = this.items.find(i => i.type === 'desk');
    const dogbed = this.items.find(i => i.type === 'dogbed');
    if (desk) {
      // Draw chair pull-out zone behind desk, sized to clearance target
      const zoneDepth = Math.max(0.8, CHAIR_CLEARANCE_TARGET) * this.scale;
      this.ctx.fillStyle = metrics.chairClearanceOk ? 'rgba(117, 218, 168, 0.08)' : 'rgba(239, 68, 68, 0.10)';
      this.ctx.fillRect(
        this.originX + desk.x * this.scale,
        this.originY + (desk.y + desk.h) * this.scale,
        desk.w * this.scale,
        zoneDepth
      );
      this.ctx.strokeStyle = metrics.chairClearanceOk ? 'rgba(117, 218, 168, 0.35)' : 'rgba(239, 68, 68, 0.45)';
      this.ctx.setLineDash([4, 4]);
      this.ctx.strokeRect(
        this.originX + desk.x * this.scale,
        this.originY + (desk.y + desk.h) * this.scale,
        desk.w * this.scale,
        zoneDepth
      );
      this.ctx.setLineDash([]);

      // Label
      this.ctx.fillStyle = metrics.chairClearanceOk ? '#75daa8' : '#ef4444';
      this.ctx.font = '600 11px "Geist", sans-serif';
      this.ctx.textAlign = 'left';
      this.ctx.textBaseline = 'top';
      this.ctx.fillText(`min ${CHAIR_CLEARANCE_TARGET}m clearance`, this.originX + desk.x * this.scale + 4, this.originY + (desk.y + desk.h) * this.scale + 4);
    }

    if (dogbed) {
      // Draw Dog Safe Zone indicator
      this.ctx.fillStyle = metrics.dogDistanceOk ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)';
      this.ctx.beginPath();
      this.ctx.arc(
        this.originX + (dogbed.x + dogbed.w / 2) * this.scale,
        this.originY + (dogbed.y + dogbed.h / 2) * this.scale,
        (dogbed.w / 2 + 0.25) * this.scale,
        0, Math.PI * 2
      );
      this.ctx.fill();
      this.ctx.strokeStyle = metrics.dogDistanceOk ? 'rgba(16, 185, 129, 0.5)' : 'rgba(239, 68, 68, 0.5)';
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
    }

    // 4. Draw Items (with rotation)
    this.items.forEach(item => {
      const isSel = this.selectedItem && this.selectedItem.id === item.id;
      const ix = this.originX + item.x * this.scale;
      const iy = this.originY + item.y * this.scale;
      const iw = item.w * this.scale;
      const ih = item.h * this.scale;
      const cx = ix + iw / 2;
      const cy = iy + ih / 2;

      this.ctx.save();
      this.ctx.translate(cx, cy);
      this.ctx.rotate((item.rotation * Math.PI) / 180);

      this.ctx.fillStyle = isSel ? 'rgba(168, 85, 247, 0.4)' : item.color + '33';
      this.ctx.strokeStyle = isSel ? '#06b6d4' : item.color;
      this.ctx.lineWidth = isSel ? 3 : 2;

      this.ctx.fillRect(-iw / 2, -ih / 2, iw, ih);
      this.ctx.strokeRect(-iw / 2, -ih / 2, iw, ih);

      this.ctx.restore();

      // Architectural elements: Door swing arc & Window frame lines
      if (item.type === 'door') {
        this.drawDoorSwing(item, ix, iy, iw, ih);
      } else if (item.type === 'window') {
        this.drawWindowFrame(item, ix, iy, iw, ih);
      }

      // Icon & Label inside item (draw in unrotated space for readability)
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = '600 12px "Geist", sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(item.label, cx, cy);
    });

    // 5. Dimension Markers
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    this.ctx.font = '600 12px "Geist", sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`${this.roomWidthM.toFixed(1)}m (Width)`, this.originX + (this.roomWidthM * this.scale) / 2, this.originY - 12);
    this.ctx.save();
    this.ctx.translate(this.originX - 14, this.originY + (this.roomHeightM * this.scale) / 2);
    this.ctx.rotate(-Math.PI / 2);
    this.ctx.fillText(`${this.roomHeightM.toFixed(1)}m (Depth)`, 0, 0);
    this.ctx.restore();
  }

  drawDoorSwing(item, ix, iy, iw, ih) {
    this.ctx.strokeStyle = '#f59e0b';
    this.ctx.setLineDash([3, 3]);
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();

    const normalized = ((item.rotation % 360) + 360) % 360;
    const radius = Math.max(iw, ih);
    const cx = ix + iw / 2;
    const cy = iy + ih / 2;

    // Determine which wall the door is closest to
    const nearTop = item.y < 0.2;
    const nearBottom = item.y + item.h > this.roomHeightM - 0.2;
    const nearLeft = item.x < 0.2;
    const nearRight = item.x + item.w > this.roomWidthM - 0.2;

    if (nearLeft) {
      this.ctx.arc(ix + iw, iy + ih / 2, radius, Math.PI / 2, Math.PI);
    } else if (nearRight) {
      this.ctx.arc(ix, iy + ih / 2, radius, -Math.PI / 2, Math.PI / 2);
    } else if (nearBottom) {
      this.ctx.arc(ix + iw / 2, iy, radius, 0, Math.PI / 2);
    } else {
      // Default / top wall
      this.ctx.arc(ix + iw / 2, iy + ih, radius, -Math.PI / 2, 0);
    }
    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }

  drawWindowFrame(item, ix, iy, iw, ih) {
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
