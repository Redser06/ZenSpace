import { describe, it, expect, beforeEach } from 'vitest';
import { EquipmentTracker } from '../js/equipment.js';

describe('EquipmentTracker smoke test', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="eqCardsGrid"></div>
      <button id="btnAddEquipment">Add</button>
      <div id="gearModalOverlay">
        <button id="btnCloseGearModal">×</button>
        <input id="gearInputName" value="Test Monitor" />
        <select id="gearInputCategory">
          <option value="Display" selected>Display</option>
        </select>
        <input id="gearInputCost" value="299" />
        <input id="gearInputPower" value="60" />
        <select id="gearInputStatus">
          <option value="To Buy" selected>To Buy</option>
        </select>
        <input id="gearInputMount" value="Monitor Arm" />
        <input id="gearInputCables" value="HDMI, Power Cable" />
        <button id="btnSaveModalGear">Save</button>
      </div>
      <div id="summaryTotalCost"></div>
      <div id="summaryTotalPower"></div>
      <div id="summaryTotalCables"></div>
      <div id="dashDeviceCount"></div>
    `;
  });

  it('renders initial equipment cards and summary', () => {
    const tracker = new EquipmentTracker([
      { id: 'eq-1', name: 'Monitor', category: 'Display', cost: 299.5, powerDraw: 60, mount: 'Arm', status: 'Owned', cablesNeeded: ['HDMI', 'Power'] }
    ]);
    const costEl = document.getElementById('summaryTotalCost');
    expect(costEl.textContent).toBe('$299.5');
    expect(document.getElementById('summaryTotalPower').textContent).toBe('60 W');
    expect(document.getElementById('summaryTotalCables').textContent).toBe('2 Connections');
    expect(document.getElementById('dashDeviceCount').textContent).toBe('1');
  });

  it('adds a new item with cables and mount from the modal', () => {
    const tracker = new EquipmentTracker([], (updated) => {
      expect(updated.length).toBe(1);
    });

    tracker.showAddModal();
    document.getElementById('gearInputName').value = 'Key Light';
    document.getElementById('gearInputCost').value = '120';
    document.getElementById('gearInputPower').value = '25';
    document.getElementById('gearInputMount').value = 'Desk Arm';
    document.getElementById('gearInputCables').value = 'USB-C, DC Power';

    tracker.saveModalGear();

    const item = tracker.equipment[0];
    expect(item.name).toBe('Key Light');
    expect(item.mount).toBe('Desk Arm');
    expect(item.cablesNeeded).toEqual(['USB-C', 'DC Power']);
    expect(document.getElementById('gearModalOverlay').classList.contains('active')).toBe(false);
  });

  it('deletes an item', () => {
    const tracker = new EquipmentTracker([
      { id: 'eq-1', name: 'Monitor', category: 'Display', cost: 299, powerDraw: 60, mount: 'Arm', status: 'Owned', cablesNeeded: ['HDMI'] }
    ]);
    tracker.deleteGear('eq-1');
    expect(tracker.equipment.length).toBe(0);
  });
});
