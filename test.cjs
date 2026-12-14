const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const url = require('node:url').pathToFileURL(require('node:path').resolve(__dirname, 'index.html')).href
;(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER || 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage({ viewport: { width: 1360, height: 820 } })
  // Tap the final output in the test profile to check the actual mix and mute control.
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (target, ...args) {
      if (target instanceof AudioDestinationNode) {
        const meter = this.context.createAnalyser()
        meter.fftSize = 2048
        connect.call(this, meter)
        const samples = new Float32Array(meter.fftSize)
        window.outputLevel = () => {
          meter.getFloatTimeDomainData(samples)
          return Math.max(...samples.map(Math.abs))
        }
      }
      return connect.call(this, target, ...args)
    }
  })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('pocketplanet.world.v2')))
  const tap = (id) => page.locator('#' + id).click({ timeout: 6000 })
  const drag = async (x, y, dx, dy) => {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + dy, { steps: 3 })
    await page.waitForTimeout(140)
    await page.mouse.up()
  }
  const place = async (key, x, y) => {
    await page.keyboard.press(String(key))
    await page.mouse.click(x, y)
    let s = await state()
    console.log(
      'Placed',
      key,
      'at',
      x,
      y,
      'total',
      s?.builds.length,
      'stage',
      s?.stage,
      await page.locator('#toast.show').allTextContents(),
    )
  }
  try {
    await page.goto(url)
    await page.waitForSelector('.card.sel')
    await page.waitForTimeout(500)
    await page.mouse.click(718, 565)
    assert.equal((await state()).collected, 1)
    await page.waitForFunction(() => window.outputLevel?.() > 0.002, null, { timeout: 5000 })
    await page.keyboard.press('v')
    await page.locator('#level-music').focus()
    await page.keyboard.press('ArrowLeft')
    assert.equal((await state()).levels.music, 77)
    await tap('muteAll')
    await page.waitForFunction(() => window.outputLevel() < 0.00001, null, { timeout: 4000 })
    await tap('muteAll')
    await page.waitForFunction(() => window.outputLevel() > 0.002, null, { timeout: 4000 })
    await tap('doneMix')
    console.log('Music output, mixer and mute passed')
    await place(1, 619, 329)
    await tap('undo')
    assert.equal((await state()).builds.length, 0)
    for (let args of [
      [1, 619, 329],
      [1, 651, 348],
      [1, 598, 365],
      [2, 684, 316],
      [2, 718, 347],
    ])
      await place(...args)
    assert.equal((await state()).page, 'l0')
    await page.reload()
    await tap('continue')
    await page.keyboard.press('v')
    assert.equal(await page.locator('#level-music').inputValue(), '77')
    await tap('doneMix')
    for (let args of [
      [4, 650, 385],
      [4, 745, 304],
      [3, 583, 302],
      [3, 570, 345],
      [3, 668, 273],
      [3, 759, 321],
      [3, 682, 384],
    ]) {
      if ((await state()).stage === 2) break
      await place(...args)
    }
    assert.equal((await state()).page, 'l1')
    await tap('continue')
    for (let [x, y] of [
      [676, 377],
      [691, 361],
      [741, 333],
      [614, 286],
      [531, 310],
    ]) {
      await place(5, x, y)
      if ((await state()).builds.filter((a) => a[0] === 4).length) break
    }
    await drag(1060, 360, -790, 0)
    await page.waitForTimeout(500)
    for (let [x, y] of [
      [680, 370],
      [650, 337],
      [630, 370],
      [745, 350],
      [713, 290],
      [636, 275],
    ]) {
      await place(5, x, y)
      if ((await state()).stage === 3) break
    }
    assert.equal((await state()).page, 'l2')
    await tap('continue')
    for (let i = 0; i < 3; i++) {
      await page.waitForTimeout(1900)
      const [lon, lat] = [
        [-53, 22],
        [68, -15],
        [172, 37],
      ][i].map((x) => (x * Math.PI) / 180)
      let theta = Math.acos(Math.cos(lon) * Math.cos(lat))
      let r = (820 * 0.102 * 3 * theta) / Math.sin(theta),
        dx = -r * Math.sin(lon) * Math.cos(lat),
        dy = r * Math.sin(lat)
      await drag(680 - dx / 2, 373 - dy / 2, dx, dy)
      if (i === 0)
        await page.waitForFunction(() => window.outputLevel?.() > 0.002, null, { timeout: 4000 })
      if (i === 1) {
        await page.waitForSelector('#receiver.alert', { timeout: 9500 })
        await page.keyboard.down('Space')
        await page.waitForFunction(
          () => document.getElementById('instruction').textContent.includes('Safe to let go'),
          null,
          { timeout: 19000 },
        )
        await page.keyboard.up('Space')
        console.log('Hid until the eye shut')
      }
      await page.waitForSelector('#listen:enabled', { timeout: 9000 })
      await tap('listen')
      assert.equal((await state()).page, 't' + i)
      console.log('Recovered tape', i + 1)
      await tap('continue')
    }
    assert.equal((await state()).page, 'choice')
    await tap('break')
    await tap('continue')
    assert.equal((await state()).ending, 'dawn')
    await tap('menu')
    await tap('replay')
    await tap('answer')
    await tap('continue')
    assert.equal((await state()).ending, 'inside')
    await page.reload()
    await page.waitForSelector('.night #menu')
    await tap('menu')
    await tap('new')
    await tap('clear')
    assert.equal((await state()).stage, 0)
    assert.deepEqual(errors, [])
    console.log('Both endings, save recovery and reset passed.')
  } catch (e) {
    await page.screenshot({ path: 'failure.png' })
    console.log(await page.locator('#instruction').textContent())
    throw e
  } finally {
    await browser.close()
  }
})()
