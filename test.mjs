import test from 'node:test';
import assert from 'node:assert/strict';
import {compare, parseField} from './calculator.js';
import {groups, modules} from './modules.js';
import {projectBrief} from './planner.js';

const example = {people:20, tools:3, price:12, budget:28, setup:0, minutes:0};
test('Beispielkosten in Cent und Zeit in Stunden', () => {
  assert.deepEqual(compare({...example, setup:200, minutes:15}), {
    old:72000, planned:56000, monthly:16000, yearly:172000, hours:260,
  });
});
test('Mehrkosten und Kostengleichheit', () => {
  assert.equal(compare({...example, budget:37}).yearly, -24000);
  assert.equal(compare({...example, setup:1920}).yearly, 0);
  assert.equal(compare({...example, price:0.1, budget:0.3}).monthly, 0);
});
test('Deutsche Eingaben und Grenzfälle', () => {
  assert.equal(parseField('price',' 0,25 ').value, 0.25);
  assert.equal(parseField('price','0').value,0);
  for (const raw of ['-2','0','1.2','2e4','','100001']) assert.ok(parseField('people',raw).error);
  for (const raw of ['-1','1,234','1.000,00','€','']) assert.ok(parseField('budget',raw).error);
});
test('Alle 48 Profile sind eindeutig und einem Bereich zugeordnet', () => {
  assert.deepEqual(modules.slice(0,3).map(item => item.id), ['A02','A01','F01']);
  assert.equal(modules.length,48);
  assert.equal(new Set(modules.map(item => item.id)).size,48);
  for (const item of modules) assert.ok(groups[item.id[0]] && item.text && item.icon);
});
test('Eigener Lernpfad und Anbindungen stehen im lokalen Briefing', () => {
  const plan = {audience:'Schichtleitung', title:'Schichtstart', lessons:['Plan', 'Rundgang', 'Übergabe']};
  const text = projectBrief({
    name:'Team Nord', plan, focus:'Eigene Idee', accent:'Petrol', logo:true,
    options:['Firmenanmeldung', 'Personalsystem'], notes:'Eigene Freigabe',
  });
  for (const value of ['Team Nord', 'Schichtleitung', 'Schichtstart', '3. Übergabe', 'Petrol',
    'Firmenanmeldung', 'Personalsystem', 'Eigene Freigabe', 'separat bereitzustellen']) {
    assert.ok(text.includes(value));
  }
});
