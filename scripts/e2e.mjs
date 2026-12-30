// Prueba en tamaño de celular. Uso: npm run build && node scripts/e2e.mjs <carpeta-capturas>
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium, devices } from 'playwright';
import { preview } from 'vite';

const out = process.argv[2] ?? 'capturas';
const server = await preview({ preview: { port: 4317 } });
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'es-CO', timezoneId: 'America/Bogota', colorScheme: 'light' });
const page = await ctx.newPage();
// La prueba no depende de internet: el reproductor se reemplaza por una página vacía.
await ctx.route(/youtube/, (route) => route.fulfill({ contentType: 'text/html', body: '' }));
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

await page.clock.install({ time: new Date('2026-12-28T07:00:00-05:00') }); // lunes
await page.goto('http://localhost:4317');
const card = (id) => page.locator(`[data-exercise="${id}"]`);
const sq = card('sentadilla-barra');
await sq.waitFor();
assert.equal(await page.locator('h1').innerText(), 'LUNES');

// Sin datos no se puede marcar.
await sq.getByRole('button', { name: 'Marcar serie 1' }).click();
await sq.getByRole('alert').waitFor();

await sq.getByLabel('Peso en kg, serie 1').fill('82,5');
await sq.getByLabel('Repeticiones, serie 1').fill('8');
await sq.getByRole('button', { name: 'Marcar serie 1' }).click();
const timer = page.getByRole('timer');
await timer.waitFor();
assert.match(await timer.innerText(), /3:00|2:59/);
await timer.getByRole('button', { name: '+15 s' }).click();
assert.match(await timer.innerText(), /3:1[345]/);
await page.screenshot({ path: `${out}/1-registro.png` });

// Sobrevive a recargar la página.
await page.reload();
await timer.waitFor();
assert.equal(await sq.getByLabel('Peso en kg, serie 1').inputValue(), '82,5');
await timer.getByRole('button', { name: 'Saltar' }).click();
await timer.waitFor({ state: 'detached' });

// Termina solo.
await sq.getByLabel('Repeticiones, serie 2').fill('7');
await sq.getByRole('button', { name: 'Marcar serie 2' }).click();
await timer.waitFor();
await page.clock.fastForward(181_000);
await timer.waitFor({ state: 'detached' });

// Elegir otro día.
await page.getByRole('button', { name: 'Cambiar día' }).click();
await page.screenshot({ path: `${out}/2-cambiar-dia.png` });
await page.getByRole('button', { name: /^Viernes/ }).click();
assert.equal(await page.locator('h1').innerText(), 'VIERNES');

// Lunes siguiente: muestra la última vez y marca con un toque.
await page.clock.setSystemTime(new Date('2027-01-04T07:00:00-05:00'));
await page.reload();
await sq.waitFor();
assert.match(await sq.locator('.last').innerText(), /82,5×8 \(3\) · 82,5×7 \(3\)/);
assert.equal(await page.getByLabel('Semana del bloque').inputValue(), '2');
await sq.getByRole('button', { name: 'Marcar serie 1' }).click();
await timer.waitFor();
assert.equal(await sq.getByLabel('Repeticiones en reserva, serie 1').inputValue(), '2');
await page.getByRole('button', { name: 'Usar modo oscuro' }).click();
await page.screenshot({ path: `${out}/3-oscuro.png` });
await timer.getByRole('button', { name: 'Saltar' }).click();

// Semana 6: serie extra en laterales. Semana 8: mitad.
await page.getByLabel('Semana del bloque').selectOption('6');
await page.getByRole('button', { name: 'Cambiar día' }).click();
await page.getByRole('button', { name: /^Martes/ }).click();
const lat = card('elevacion-lateral-polea');
await lat.waitFor();
assert.equal(await lat.locator('.row:not(.head)').count(), 5);
await page.getByLabel('Semana del bloque').selectOption('8');
assert.equal(await lat.locator('.row:not(.head)').count(), 2);

// Cardio queda guardado.
await page.getByRole('button', { name: 'Marcar cardio' }).click();
await page.locator('.cardio.complete').waitFor();

// Pantalla angosta: nada se sale a lo ancho.
await page.setViewportSize({ width: 320, height: 640 });
assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 320), 'desborda a 320 px');
await page.screenshot({ path: `${out}/4-angosto.png` });

// Etapa 2: aviso de subir peso y gráficas.
await page.setViewportSize(devices['Pixel 7'].viewport);
await page.evaluate(async () => {
  const db = await new Promise((r) => { const q = indexedDB.open('gimnasio'); q.onsuccess = () => r(q.result); });
  const tx = db.transaction('sets', 'readwrite');
  const sessions = [['2026-10-05', 72.5, 7], ['2026-11-02', 77.5, 8], ['2026-11-30', 80, 6], ['2027-01-18', 82.5, 7], ['2027-01-25', 85, 8]];
  for (const [date, weight, reps] of sessions)
    for (let set = 1; set <= 4; set++) tx.objectStore('sets').put({ date, exerciseId: 'sentadilla-barra', set, weight, reps, rir: 2, ts: 0 });
  await new Promise((r) => (tx.oncomplete = r));
});
await page.clock.setSystemTime(new Date('2027-02-01T07:00:00-05:00'));
await page.reload();
await page.getByLabel('Semana del bloque').selectOption('2');
await sq.locator('.up').waitFor();
assert.match(await sq.locator('.up').innerText(), /Sube a 87,5 kg y vuelve a 6/);
assert.equal(await sq.getByLabel('Peso en kg, serie 1').getAttribute('placeholder'), '87,5');
assert.equal(await sq.getByLabel('Repeticiones, serie 1').getAttribute('placeholder'), '6');
await page.screenshot({ path: `${out}/5-subir-peso.png` });
await sq.getByRole('button', { name: /^Gráficas/ }).click();
const dialog = page.getByRole('dialog');
await dialog.locator('[data-metric="peso"] svg').waitFor();
assert.equal(await dialog.locator('svg').count(), 3);
const rows = () => dialog.locator('[data-metric="peso"] tr').count();
const three = await rows();
await dialog.getByRole('button', { name: 'Todo' }).click();
assert.ok((await rows()) > three);
await dialog.getByRole('button', { name: '1 mes' }).click();
assert.equal(await rows(), 3); // 4, 18 y 25 de enero
await dialog.getByRole('button', { name: 'Todo' }).click();
await page.screenshot({ path: `${out}/6-graficas.png` });
await page.evaluate(() => (document.documentElement.dataset.theme = 'light'));
await page.screenshot({ path: `${out}/7-graficas-claro.png` });
await page.goBack();
await dialog.waitFor({ state: 'detached' });

// Etapa 3: rotación semanal, cambiar y técnica.
await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
const rot = page.getByRole('region', { name: 'Cambios de la semana' });
await rot.waitFor();
assert.equal(await rot.locator('.proposal').count(), 6); // salto + 5 secundarios
await page.screenshot({ path: `${out}/8-rotacion.png` });
await rot.locator('.proposal', { hasText: 'Prensa' }).getByRole('button', { name: 'Cambiar' }).click();
await card('hack').waitFor();
await rot.locator('.proposal', { hasText: 'Extensión' }).getByRole('button', { name: 'Dejar igual' }).click();
assert.equal(await rot.locator('.proposal').count(), 4);
await card('extension-cuadriceps').waitFor();

// Solo hoy, y el historial queda aparte.
await sq.getByRole('button', { name: /^Cambiar/ }).click();
await page.getByRole('button', { name: /^Sentadilla en multipower/ }).click();
await page.screenshot({ path: `${out}/9-cambiar.png` });
await page.getByRole('button', { name: 'Solo hoy' }).click();
await card('sentadilla-smith').waitFor();
assert.match(await card('sentadilla-smith').locator('.last').innerText(), /Primera vez/);
await page.clock.setSystemTime(new Date('2027-02-08T07:00:00-05:00'));
await page.reload();
await sq.waitFor();
await card('hack').waitFor(); // la rotación aceptada se mantiene

// Todo el bloque.
await sq.getByRole('button', { name: /^Cambiar/ }).click();
await page.getByRole('button', { name: /^Sentadilla con mancuernas/ }).click();
await page.getByRole('button', { name: 'Todo el bloque' }).click();
await card('sentadilla-mancuernas').waitFor();
await page.getByLabel('Semana del bloque').selectOption('4');
await card('sentadilla-mancuernas').waitFor();
await page.clock.setSystemTime(new Date('2027-02-15T07:00:00-05:00'));
await page.reload();
await card('sentadilla-mancuernas').waitFor();

await card('sentadilla-mancuernas').getByRole('button', { name: /^Técnica/ }).click();
await page.getByRole('dialog').locator('svg').first().waitFor();
assert.equal(await page.getByRole('dialog').locator('li').count(), 3);
await page.screenshot({ path: `${out}/10-tecnica.png` });
await page.getByRole('button', { name: '← Volver' }).click();
await page.getByRole('dialog').waitFor({ state: 'detached' });

// Viernes atlético: sin columna de reserva y con metros.
await page.getByRole('button', { name: 'Cambiar día' }).click();
await page.getByRole('button', { name: /^Viernes/ }).click();
const walk = card('granjero');
await walk.waitFor();
assert.equal(await walk.getByLabel(/reserva/i).count(), 0);
await walk.getByLabel('Peso en kg, serie 1').fill('24');
await walk.getByLabel('metros, serie 1').fill('30');
await walk.getByRole('button', { name: 'Marcar serie 1' }).click();
await walk.locator('.row.done').waitFor();
await timer.getByRole('button', { name: 'Saltar' }).click();
await page.screenshot({ path: `${out}/11-viernes.png` });
await walk.scrollIntoViewIfNeeded();
await page.screenshot({ path: `${out}/12-granjero.png` });

// Press de pecho de vuelta el viernes, y proteína.
await card('press-inclinado-maquina').waitFor();
const protein = page.getByRole('region', { name: 'Proteína de hoy' });
await protein.getByLabel('Tu peso (kg)').fill('80');
await protein.getByRole('button', { name: '+40 g' }).click();
await protein.getByLabel('Otra cantidad en gramos').fill('-10');
await protein.getByRole('button', { name: 'Sumar' }).click();
assert.match(await protein.innerText(), /30 de 128 g/);
await page.reload();
assert.match(await protein.innerText(), /30 de 128 g/);
await protein.scrollIntoViewIfNeeded();
await page.screenshot({ path: `${out}/13-proteina.png` });

// Video en los ejercicios de la rutina; sin internet, el dibujo.
await card('pantorrilla-pie').getByRole('button', { name: /^Técnica/ }).click();
const tech = page.getByRole('dialog');
assert.match(await tech.locator('iframe').getAttribute('src'), /embed\/ucy86plaufg/);
await ctx.setOffline(true);
await tech.locator('svg').first().waitFor();
assert.equal(await tech.locator('iframe').count(), 0);
await ctx.setOffline(false);

assert.deepEqual(errors, []);
console.log('OK');
// Etapa 4: cuerpo, fotos, semana, copia y sin internet.
page.on('dialog', (d) => d.accept());
const back = () => page.getByRole('button', { name: '← Volver' }).click();
await page.getByRole('button', { name: '← Volver' }).click();
await page.getByRole('button', { name: /Toca medirte/ }).click();
await dialog.getByLabel('Peso (kg)').fill('80,4');
await dialog.getByLabel('Cintura (cm)').fill('86');
await dialog.getByLabel('Hombros (cm)').fill('118');
await dialog.getByRole('button', { name: 'Guardar medidas' }).click();
await dialog.locator('[data-body="shoulders"] svg').waitFor();
await dialog.locator('input[type=file]').setInputFiles('public/icon-512.png');
await dialog.locator('.photos img').waitFor();
await page.screenshot({ path: `${out}/15-cuerpo.png` });
await back();
assert.equal(await page.getByRole('button', { name: /Toca medirte/ }).count(), 0);

await page.getByRole('button', { name: 'Mi semana' }).click();
await dialog.getByText(/Días cumplidos/).waitFor();
await page.screenshot({ path: `${out}/16-semana.png` });
await dialog.getByRole('button', { name: '← Anterior' }).click();
await back();

await page.getByRole('button', { name: 'Copia' }).click();
const [download] = await Promise.all([page.waitForEvent('download'), dialog.getByRole('button', { name: 'Exportar copia' }).click()]);
const file = `${out}/copia.json`;
await download.saveAs(file);
const copy = JSON.parse(readFileSync(file, 'utf8'));
assert.ok(copy.sets.length > 10 && copy.photos.length === 1);
writeFileSync(`${out}/mala.json`, '{"app":"otra"}');
await dialog.locator('input[type=file]').setInputFiles(`${out}/mala.json`);
await dialog.getByText(/no es una copia válida/).waitFor();

// Borra todo e importa: los datos vuelven.
await page.evaluate(async () => {
  const db = await new Promise((r) => { const q = indexedDB.open('gimnasio'); q.onsuccess = () => r(q.result); });
  const tx = db.transaction(['sets', 'body', 'photos'], 'readwrite');
  for (const s of ['sets', 'body', 'photos']) tx.objectStore(s).clear();
  await new Promise((r) => (tx.oncomplete = r));
});
await Promise.all([page.waitForEvent('load'), dialog.locator('input[type=file]').setInputFiles(file)]);
await page.getByRole('button', { name: 'Mi cuerpo' }).click();
await dialog.locator('.photos img').waitFor();
await back();

// Con el servidor apagado la app sigue abriendo.
assert.deepEqual(errors, []);
await page.evaluate(() => navigator.serviceWorker.ready);
server.httpServer.closeAllConnections();
await server.close();
await ctx.setOffline(true);
await page.reload();
await page.locator('h1').waitFor();
await sq.or(page.locator('[data-exercise]').first()).first().waitFor();

console.log('SIN INTERNET OK');
await browser.close();
