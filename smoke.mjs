import { chromium } from 'playwright';

const getState = async (page) => {
  const raw = await page.evaluate(() => localStorage.getItem('zen_space_office_data_v1'));
  return raw ? JSON.parse(raw) : null;
};

const switchTab = async (page, tab) => {
  await page.click(`.nav-item[data-tab="${tab}"]`);
  await page.waitForTimeout(400);
};

const getLastItem = (state) => state.floorplan.items[state.floorplan.items.length - 1];

const itemPageCenter = async (page, item, room) => {
  const canvas = await page.locator('#floorplanCanvas').elementHandle();
  const bbox = await canvas.boundingBox();
  const { cssWidth, cssHeight } = await page.evaluate(() => {
    const c = document.getElementById('floorplanCanvas');
    return { cssWidth: parseFloat(c.style.width), cssHeight: parseFloat(c.style.height) };
  });
  const margin = 40;
  const scale = Math.min((cssWidth - margin * 2) / room.roomWidth, (cssHeight - margin * 2) / room.roomHeight);
  const originX = (cssWidth - room.roomWidth * scale) / 2;
  const originY = (cssHeight - room.roomHeight * scale) / 2;
  return {
    x: bbox.x + originX + (item.x + item.w / 2) * scale,
    y: bbox.y + originY + (item.y + item.h / 2) * scale
  };
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const log = (msg) => console.log(`[SMOKE] ${msg}`);
  const fail = (msg) => { console.error(`[SMOKE FAIL] ${msg}`); process.exitCode = 1; };

  page.on('console', (m) => console.log(`[PAGE ${m.type()}] ${m.text()}`));
  page.on('pageerror', (err) => fail(`Page error: ${err.message}`));

  try {
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
    await page.evaluate(() => { localStorage.removeItem('zen_space_office_data_v1'); location.reload(); });
    await page.waitForLoadState('networkidle');
    log(`Page loaded: ${await page.title()}`);
    await page.waitForTimeout(800);

    const initialState = await getState(page);
    if (!initialState) fail('App did not save initial state to localStorage');
    else log(`Initial localStorage state version ${initialState.version}`);

    // Floorplan: add a dog bed
    const initialCount = initialState.floorplan.items.length;
    await page.click('.palette-add-btn[data-type="dogbed"]');
    await page.waitForTimeout(250);
    let state = await getState(page);
    let last = getLastItem(state);
    if (state.floorplan.items.length === initialCount + 1 && last.type === 'dogbed') log(`Added dogbed item (count=${state.floorplan.items.length})`);
    else fail(`dogbed add failed: ${JSON.stringify(state.floorplan)}`);

    // Rotate selected
    await page.click('#btnRotateItem');
    await page.waitForTimeout(250);
    state = await getState(page);
    last = getLastItem(state);
    if (last.rotation === 90) log('Rotate applied (rotation=90)');
    else fail(`Rotate failed: ${JSON.stringify(last)}`);

    // Drag selected item
    const beforeDrag = { ...last };
    const start = await itemPageCenter(page, beforeDrag, state.floorplan);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 80, start.y + 60, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    state = await getState(page);
    last = getLastItem(state);
    if (last.x !== beforeDrag.x || last.y !== beforeDrag.y) log(`Drag moved item (${beforeDrag.x.toFixed(2)},${beforeDrag.y.toFixed(2)}) -> (${last.x.toFixed(2)},${last.y.toFixed(2)})`);
    else fail('Drag did not move item');

    // Wall snap top
    await page.click('.btn-wall-snap[data-wall="top"]');
    await page.waitForTimeout(250);
    state = await getState(page);
    last = getLastItem(state);
    if (last.y === 0) log(`Wall snap applied (y=${last.y})`);
    else fail(`Wall snap failed: ${JSON.stringify(last)}`);

    // Delete selected
    await page.click('#btnDeleteItem');
    await page.waitForTimeout(250);
    state = await getState(page);
    if (state.floorplan.items.length === initialCount) log('Delete removed dogbed');
    else fail(`Delete failed: ${state.floorplan.items.length} vs ${initialCount}`);

    // Room resize
    await page.fill('#inputRoomWidth', '4.5');
    await page.fill('#inputRoomHeight', '3.8');
    await page.waitForTimeout(350);
    state = await getState(page);
    if (state.floorplan.roomWidth === 4.5 && state.floorplan.roomHeight === 3.8) log('Room resize applied');
    else fail(`Room resize failed: ${JSON.stringify(state.floorplan)}`);

    // Cable checklist toggle (Inventory tab)
    await switchTab(page, 'inventory');
    const cableCheckboxes = await page.locator('#cableChecklistContainer input[type="checkbox"]').all();
    if (cableCheckboxes.length > 0) {
      const first = cableCheckboxes[0];
      const firstLabel = await first.evaluate(el => el.closest('label')?.textContent?.trim());
      const wasChecked = await first.isChecked();
      await first.click();
      await page.waitForTimeout(250);
      state = await getState(page);
      const firstTask = state.cableChecklist[0];
      if (firstTask.completed !== wasChecked) log(`Cable checklist toggled "${firstLabel?.slice(0, 30)}" ${wasChecked} -> ${firstTask.completed}`);
      else fail('Cable checklist toggle not persisted');
    } else {
      fail('No cable checklist checkboxes found');
    }

    // Equipment add/delete
    const eqBefore = (await getState(page)).equipment.length;
    await page.click('#btnAddEquipment');
    await page.fill('#gearInputName', 'Test Webcam');
    await page.fill('#gearInputCost', '99');
    await page.fill('#gearInputPower', '5');
    await page.click('#btnSaveModalGear');
    await page.waitForTimeout(350);
    state = await getState(page);
    if (state.equipment.length === eqBefore + 1 && state.equipment.some(e => e.name === 'Test Webcam')) log(`Equipment added (count=${state.equipment.length})`);
    else fail('Equipment add failed');

    const deleteButtons = await page.locator('.btn-delete-gear').all();
    if (deleteButtons.length > 0) {
      await deleteButtons[0].click();
      await page.waitForTimeout(350);
      state = await getState(page);
      if (state.equipment.length === eqBefore) log('Equipment deleted');
      else fail(`Equipment delete failed: ${state.equipment.length} vs ${eqBefore}`);
    } else {
      fail('No equipment delete button found');
    }

    // Ergonomics slider change
    await switchTab(page, 'ergonomics');
    await page.fill('#inputUserHeight', '185');
    await page.dispatchEvent('#inputUserHeight', 'input');
    await page.dispatchEvent('#inputUserHeight', 'change');
    await page.waitForTimeout(350);
    state = await getState(page);
    if (state.ergonomicsProfile.userHeightCm === 185) log('Ergonomics slider updated and persisted');
    else fail(`Ergonomics slider failed: ${JSON.stringify(state.ergonomicsProfile)}`);

    // Export JSON
    await switchTab(page, 'dashboard');
    await page.click('#btnExportLovable');
    await page.waitForTimeout(400);
    const exportValue = await page.inputValue('#lovableJsonOutput');
    if (exportValue && exportValue.includes('ZenSpace') && exportValue.includes('supabase_sql_seed')) log('Export JSON produced');
    else fail('Export JSON missing or invalid');

    await browser.close();
    if (process.exitCode) log('Smoke test completed with failures');
    else log('Smoke test complete — all checks passed');
  } catch (err) {
    fail(err.message);
    try { await browser.close(); } catch {}
  }
})();
