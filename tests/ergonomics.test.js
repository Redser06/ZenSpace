import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ErgonomicsCalculator } from '../js/ergonomics.js';

describe('ErgonomicsCalculator math', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="ergoContainer">
        <input id="inputUserHeight" value="178" />
        <input id="inputDeskHeight" value="72" />
        <input id="inputEyeDist" value="65" />
        <input id="inputMonitorSize" value="34" />
        <span id="valUserHeight"></span>
        <span id="valDeskHeight"></span>
        <span id="valEyeDist"></span>
        <span id="valMonitorSize"></span>
        <span id="resEyeHeight"></span>
        <span id="resStandHeight"></span>
        <span id="resCameraAngle"></span>
        <span id="resDogSafety"></span>
        <span id="resEyeDistanceOutput"></span>
        <canvas id="ergoCanvas"></canvas>
      </div>
    `;
    // Minimal canvas mock
    document.getElementById('ergoCanvas').getContext = vi.fn(() => ({
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      fillText: vi.fn(),
      setLineDash: vi.fn(),
      strokeStyle: '',
      fillStyle: '',
      lineWidth: 1,
      textAlign: '',
      textBaseline: ''
    }));
    global.devicePixelRatio = 1;
  });

  it('computes seated eye height from user height', () => {
    const calc = new ErgonomicsCalculator('ergoContainer', { userHeightCm: 180 });
    expect(calc.getData().userHeightCm).toBe(180);
    expect(calc.getData().webcamHeightAboveFloorCm).toBeGreaterThan(100);
  });

  it('updates values when height input changes', () => {
    const calc = new ErgonomicsCalculator('ergoContainer', { userHeightCm: 178 });
    const input = document.getElementById('inputUserHeight');
    input.value = '190';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(calc.getData().userHeightCm).toBe(190);
    expect(document.getElementById('valUserHeight').textContent).toBe('190 cm');
  });

  it('derives camera tilt from eye distance', () => {
    const near = new ErgonomicsCalculator('ergoContainer', { eyeDistanceCm: 55 });
    expect(near.getData().eyeDistanceCm).toBe(55);

    const far = new ErgonomicsCalculator('ergoContainer', { eyeDistanceCm: 80 });
    const cameraAngleText = document.getElementById('resCameraAngle').textContent;
    expect(cameraAngleText).toMatch(/Tilt -?\d+° to 0°/);
    expect(far.getData().eyeDistanceCm).toBe(80);
  });

  it('outputs ergonomic data payload', () => {
    const calc = new ErgonomicsCalculator('ergoContainer', {
      userHeightCm: 170,
      deskHeightCm: 70,
      eyeDistanceCm: 60,
      monitorSize: 27
    });
    const data = calc.getData();
    expect(data.userHeightCm).toBe(170);
    expect(data.deskHeightCm).toBe(70);
    expect(data.eyeDistanceCm).toBe(60);
    expect(data.monitorSize).toBe(27);
    expect(data.webcamHeightAboveFloorCm).toBeGreaterThan(0);
  });
});
