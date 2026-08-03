/* Ergonomics & Webcam Framing Calculator Module */

export class ErgonomicsCalculator {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.userHeight = 178; // cm
    this.deskHeight = 72;  // cm
    this.eyeDistance = 65; // cm
    this.monitorSize = 34; // inches

    this.bindEvents();
    this.recalculate();
  }

  bindEvents() {
    const heightInput = document.getElementById('inputUserHeight');
    const deskInput = document.getElementById('inputDeskHeight');
    const distInput = document.getElementById('inputEyeDist');
    const sizeInput = document.getElementById('inputMonitorSize');

    if (heightInput) heightInput.addEventListener('input', (e) => {
      this.userHeight = parseInt(e.target.value) || 178;
      document.getElementById('valUserHeight').textContent = `${this.userHeight} cm`;
      this.recalculate();
    });

    if (deskInput) deskInput.addEventListener('input', (e) => {
      this.deskHeight = parseInt(e.target.value) || 72;
      document.getElementById('valDeskHeight').textContent = `${this.deskHeight} cm`;
      this.recalculate();
    });

    if (distInput) distInput.addEventListener('input', (e) => {
      this.eyeDistance = parseInt(e.target.value) || 65;
      document.getElementById('valEyeDist').textContent = `${this.eyeDistance} cm`;
      this.recalculate();
    });

    if (sizeInput) sizeInput.addEventListener('change', (e) => {
      this.monitorSize = parseInt(e.target.value) || 34;
      this.recalculate();
    });
  }

  recalculate() {
    // Standard ergonomics formula:
    // Seated eye height above floor ~= UserHeight * 0.71 - 10cm
    const seatedEyeHeight = Math.round(this.userHeight * 0.71 - 8);
    const monitorTopHeight = seatedEyeHeight;
    const monitorCenterHeight = Math.round(seatedEyeHeight - (this.monitorSize * 2.54 * 0.45));
    const monitorStandHeightAboveDesk = Math.max(10, monitorTopHeight - this.deskHeight - (this.monitorSize * 2.54 * 0.5));
    
    // Camera framing: Webcam eye-level offset
    const webcamHeightAboveFloor = monitorTopHeight + 4; // Top of bezel

    // Dog ergonomics: Cable safety zone
    const dogSafetyFloorClearance = 35; // cm minimum clearance

    // Update DOM UI elements
    const eyeHeightEl = document.getElementById('resEyeHeight');
    const standHeightEl = document.getElementById('resStandHeight');
    const cameraAngleEl = document.getElementById('resCameraAngle');
    const dogSafetyEl = document.getElementById('resDogSafety');

    if (eyeHeightEl) eyeHeightEl.textContent = `${seatedEyeHeight} cm from floor`;
    if (standHeightEl) standHeightEl.textContent = `${Math.round(monitorStandHeightAboveDesk)} cm arm elevation`;
    if (cameraAngleEl) cameraAngleEl.textContent = `Eye-Level (Tilt -2° to 0°)`;
    if (dogSafetyEl) dogSafetyEl.textContent = `Keep all cords elevated > ${dogSafetyFloorClearance} cm`;

    this.renderErgoDiagram(seatedEyeHeight, this.deskHeight, webcamHeightAboveFloor);
  }

  renderErgoDiagram(eyeHeight, deskH, webcamH) {
    const canvas = document.getElementById('ergoCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.clientWidth || 600;
    canvas.height = 360;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Floor Line
    const floorY = 320;
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, floorY);
    ctx.lineTo(canvas.width - 30, floorY);
    ctx.stroke();

    // Scale: 1cm = 1.8 pixels
    const pxScale = 1.8;

    // Draw Desk
    const deskY = floorY - deskH * pxScale;
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(260, deskY, 220, 16);
    // Desk Legs
    ctx.fillStyle = '#374151';
    ctx.fillRect(280, deskY + 16, 16, floorY - (deskY + 16));
    ctx.fillRect(440, deskY + 16, 16, floorY - (deskY + 16));

    // Draw Monitor & Arm
    const monitorTopY = floorY - eyeHeight * pxScale;
    const monitorH = (this.monitorSize * 2.54 * 0.45) * pxScale;
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 3;
    ctx.fillRect(400, monitorTopY, 18, monitorH);
    ctx.strokeRect(400, monitorTopY, 18, monitorH);

    // Monitor Arm
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(400, monitorTopY + monitorH / 2);
    ctx.lineTo(440, deskY);
    ctx.stroke();

    // Draw Person (Side view stick figure)
    const personX = 140;
    const headY = floorY - eyeHeight * pxScale;
    
    // Head & Eye
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(personX, headY, 22, 0, Math.PI * 2);
    ctx.fill();

    // Eye Sight Line (Cyan dotted line to monitor top)
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(personX + 15, headY);
    ctx.lineTo(400, monitorTopY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label Sight Line
    ctx.fillStyle = '#06b6d4';
    ctx.font = '600 12px "Plus Jakarta Sans"';
    ctx.fillText('0° Eye-Level Line', 230, headY - 8);

    // Draw Dog Nook / Bed under desk
    ctx.fillStyle = '#10b98133';
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.fillRect(290, floorY - 30, 110, 26);
    ctx.strokeRect(290, floorY - 30, 110, 26);

    ctx.fillStyle = '#10b981';
    ctx.font = '600 11px sans-serif';
    ctx.fillText('Dog Bed Safe Nook', 300, floorY - 12);
  }

  getData() {
    return {
      userHeightCm: this.userHeight,
      deskHeightCm: this.deskHeight,
      eyeDistanceCm: this.eyeDistance,
      monitorSize: this.monitorSize
    };
  }
}
