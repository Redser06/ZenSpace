/* Ergonomics & Webcam Framing Calculator Module */

export class ErgonomicsCalculator {
  constructor(containerId, initialProfile = {}) {
    this.container = document.getElementById(containerId);
    this.userHeight = initialProfile.userHeightCm || 178; // cm
    this.deskHeight = initialProfile.deskHeightCm || 72;  // cm
    this.eyeDistance = initialProfile.eyeDistanceCm || 65; // cm
    this.monitorSize = initialProfile.monitorSize || 34; // inches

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
      const valEl = document.getElementById('valUserHeight');
      if (valEl) valEl.textContent = `${this.userHeight} cm`;
      this.recalculate();
    });

    if (deskInput) deskInput.addEventListener('input', (e) => {
      this.deskHeight = parseInt(e.target.value) || 72;
      const valEl = document.getElementById('valDeskHeight');
      if (valEl) valEl.textContent = `${this.deskHeight} cm`;
      this.recalculate();
    });

    if (distInput) distInput.addEventListener('input', (e) => {
      this.eyeDistance = parseInt(e.target.value) || 65;
      const valEl = document.getElementById('valEyeDist');
      if (valEl) valEl.textContent = `${this.eyeDistance} cm`;
      this.recalculate();
    });

    if (sizeInput) sizeInput.addEventListener('change', (e) => {
      this.monitorSize = parseInt(e.target.value) || 34;
      const valEl = document.getElementById('valMonitorSize');
      if (valEl) valEl.textContent = `${this.monitorSize}"`;
      this.recalculate();
    });
  }

  recalculate() {
    // Seated eye height above floor ~= UserHeight * 0.71 - 10cm
    const seatedEyeHeight = Math.round(this.userHeight * 0.71 - 10);
    const monitorTopHeight = seatedEyeHeight;
    const monitorCenterHeight = Math.round(seatedEyeHeight - (this.monitorSize * 2.54 * 0.45));
    const monitorStandHeightAboveDesk = Math.max(10, monitorTopHeight - this.deskHeight - (this.monitorSize * 2.54 * 0.5));

    // Webcam sits at top bezel, ~4cm above monitor top
    this.webcamHeightAboveFloor = monitorTopHeight + 4;

    // Dog ergonomics: Cable safety zone clearance
    const dogSafetyFloorClearance = 40; // cm minimum clearance (matches UI copy)

    // Camera angle recommendation derived from viewing distance
    // For typical webcam placement, a small downward tilt is needed when far away.
    const cameraTilt = Math.max(-5, Math.min(0, Math.round((this.eyeDistance - 55) * -0.15)));

    // Update DOM UI elements
    const eyeHeightEl = document.getElementById('resEyeHeight');
    const standHeightEl = document.getElementById('resStandHeight');
    const cameraAngleEl = document.getElementById('resCameraAngle');
    const dogSafetyEl = document.getElementById('resDogSafety');
    const eyeDistanceOutputEl = document.getElementById('resEyeDistanceOutput');

    const monitorSizeEl = document.getElementById('valMonitorSize');
    if (monitorSizeEl) monitorSizeEl.textContent = `${this.monitorSize}"`;
    if (eyeHeightEl) eyeHeightEl.textContent = `${seatedEyeHeight} cm from floor`;
    if (standHeightEl) standHeightEl.textContent = `${Math.round(monitorStandHeightAboveDesk)} cm arm elevation`;
    if (cameraAngleEl) cameraAngleEl.textContent = `Eye-Level (Tilt ${cameraTilt}° to 0°)`;
    if (dogSafetyEl) dogSafetyEl.textContent = `Keep all cords elevated > ${dogSafetyFloorClearance} cm`;
    if (eyeDistanceOutputEl) eyeDistanceOutputEl.textContent = `${this.eyeDistance} cm recommended viewing distance`;

    this.renderErgoDiagram(seatedEyeHeight, this.deskHeight, this.webcamHeightAboveFloor);
  }

  renderErgoDiagram(eyeHeight, deskH, webcamH) {
    const canvas = document.getElementById('ergoCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const parent = canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    const cssWidth = parent.clientWidth || 600;
    const cssHeight = parent.clientHeight || 360;

    canvas.width = Math.floor(cssWidth * dpr);
    canvas.height = Math.floor(cssHeight * dpr);
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, cssWidth, cssHeight);

    // Floor Line
    const floorY = cssHeight - 40;
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, floorY);
    ctx.lineTo(cssWidth - 30, floorY);
    ctx.stroke();

    // Scale: 1cm = 1.8 pixels (vertical scale)
    const pxScale = 1.8;
    const personX = Math.max(120, cssWidth * 0.22);
    const deskX = Math.max(260, cssWidth * 0.48);
    const deskWidth = Math.min(220, cssWidth * 0.38);

    // Draw Desk
    const deskY = floorY - deskH * pxScale;
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(deskX, deskY, deskWidth, 16);
    // Desk Legs
    ctx.fillStyle = '#374151';
    ctx.fillRect(deskX + 20, deskY + 16, 16, floorY - (deskY + 16));
    ctx.fillRect(deskX + deskWidth - 36, deskY + 16, 16, floorY - (deskY + 16));

    // Draw Monitor & Arm
    const monitorTopY = floorY - eyeHeight * pxScale;
    const monitorH = (this.monitorSize * 2.54 * 0.45) * pxScale;
    const monitorW = Math.min(18, (this.monitorSize * 2.54 * 0.08) * pxScale);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 3;
    ctx.fillRect(deskX + deskWidth / 2 - monitorW / 2, monitorTopY, monitorW, monitorH);
    ctx.strokeRect(deskX + deskWidth / 2 - monitorW / 2, monitorTopY, monitorW, monitorH);

    // Monitor Arm
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(deskX + deskWidth / 2, monitorTopY + monitorH / 2);
    ctx.lineTo(deskX + deskWidth / 2 + 40, deskY);
    ctx.stroke();

    // Draw Person (Side view stick figure)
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
    ctx.lineTo(deskX + deskWidth / 2 - monitorW / 2, monitorTopY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label Sight Line
    ctx.fillStyle = '#06b6d4';
    ctx.font = '600 12px "Geist", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('0° Eye-Level Line', (personX + deskX + deskWidth / 2) / 2, headY - 8);

    // Viewing distance annotation
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '500 11px "Geist", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.eyeDistance} cm view distance`, (personX + deskX + deskWidth / 2) / 2, floorY - 8);

    // Draw Dog Nook / Bed under desk
    ctx.fillStyle = '#10b98133';
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    const nookW = Math.min(110, deskWidth * 0.55);
    ctx.fillRect(deskX + 30, floorY - 30, nookW, 26);
    ctx.strokeRect(deskX + 30, floorY - 30, nookW, 26);

    ctx.fillStyle = '#10b981';
    ctx.font = '600 11px "Geist", sans-serif';
    ctx.fillText('Dog Bed Safe Nook', deskX + 30 + nookW / 2, floorY - 12);
  }

  getData() {
    return {
      userHeightCm: this.userHeight,
      deskHeightCm: this.deskHeight,
      eyeDistanceCm: this.eyeDistance,
      monitorSize: this.monitorSize,
      webcamHeightAboveFloorCm: this.webcamHeightAboveFloor
    };
  }
}
