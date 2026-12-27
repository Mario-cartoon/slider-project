const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function element(index) {
  const handlers = {};
  const attributes = {};
  const classes = new Set();
  return {
    dataset: { slide: String(index) },
    classList: {
      toggle(name, active) { active ? classes.add(name) : classes.delete(name); },
      contains(name) { return classes.has(name); }
    },
    setAttribute(name, value) { attributes[name] = value; },
    removeAttribute(name) { delete attributes[name]; },
    getAttribute(name) { return attributes[name]; },
    addEventListener(name, fn) { handlers[name] = fn; },
    dispatch(name, event = {}) { handlers[name]({ preventDefault() {}, ...event }); }
  };
}

function createSlider() {
  const links = Array.from({ length: 3 }, (_, i) => element(i));
  const dots = Array.from({ length: 3 }, (_, i) => element(i));
  const fields = {
    '#project-city': element(),
    '#project-area': element(),
    '#project-time': element(),
    '#project-cost': element(),
    '#project-image': element(),
    '.projects__arrow--prev': element(),
    '.projects__arrow--next': element()
  };
  const slider = element();
  slider.querySelector = (selector) => fields[selector];
  slider.querySelectorAll = (selector) => selector === '.projects__link' ? links : dots;
  const document = { querySelector: () => slider };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../script.js'), 'utf8'), { document });

  function check(index) {
    const expected = [
      ['Rostov-on-Don\nLCD admiral', '81 m2', '3.5 months', 'admiral.jpg'],
      ['Sochi\nThieves', '105 m2', '4 months', 'sochi.jpg'],
      ['Rostov-on-Don\nPatriotic', '93 m2', '3 months', 'patriotic.jpg']
    ][index];

    assert.equal(fields['#project-city'].textContent, expected[0]);
    assert.equal(fields['#project-area'].textContent, expected[1]);
    assert.equal(fields['#project-time'].textContent, expected[2]);
    assert.equal(fields['#project-cost'].textContent, 'Upon request');
    assert.equal(fields['#project-image'].src, 'images/' + expected[3]);
    assert.ok(fields['#project-image'].alt);
    assert.ok(fs.existsSync(path.join(__dirname, '..', fields['#project-image'].src)));
    for (const controls of [links, dots]) {
      controls.forEach((control, i) => {
        assert.equal(control.classList.contains('is-active'), i === index);
        assert.equal(control.getAttribute('aria-current'), i === index ? 'true' : undefined);
      });
    }
  }

  return { check, links, dots, slider, previous: fields['.projects__arrow--prev'], next: fields['.projects__arrow--next'] };
}

test('Initial slide, forward and backward looping', () => {
  const { check, previous, next } = createSlider();
  check(0);
  [1, 2, 0].forEach((index) => { next.dispatch('click'); check(index); });
  [2, 1, 0].forEach((index) => { previous.dispatch('click'); check(index); });
});

test('Dots select all slides and synchronize controls', () => {
  const { dots, check, next } = createSlider();
  [2, 0, 1].forEach((index) => { dots[index].dispatch('click'); check(index); });
  next.dispatch('click'); check(2);
});

test('Links select all slides and synchronize controls', () => {
  const { links, check, previous } = createSlider();
  [1, 0, 2].forEach((index) => { links[index].dispatch('click'); check(index); });
  previous.dispatch('click'); check(1);
});

test('Keyboard arrows loop and update all data', () => {
  const { slider, check } = createSlider();
  slider.dispatch('keydown', { key: 'ArrowLeft' }); check(2);
  slider.dispatch('keydown', { key: 'ArrowRight' }); check(0);
});
