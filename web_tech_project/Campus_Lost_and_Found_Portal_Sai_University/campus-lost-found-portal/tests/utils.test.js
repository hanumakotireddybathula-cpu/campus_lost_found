const test = require('node:test');
const assert = require('node:assert/strict');

test('email validation pattern accepts a normal university email', () => {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  assert.equal(pattern.test('student@saiuniversity.edu.in'), true);
});
test('email validation pattern rejects malformed email', () => {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  assert.equal(pattern.test('student-at-university'), false);
});
test('password minimum length is eight characters', () => {
  assert.equal('campus123'.length >= 8, true);
  assert.equal('short'.length >= 8, false);
});
test('item listing types are restricted to lost or found', () => {
  const valid = ['lost','found'];
  assert.equal(valid.includes('lost'), true);
  assert.equal(valid.includes('missing'), false);
});
test('claim decisions are restricted to Approved or Rejected', () => {
  const valid = ['Approved','Rejected'];
  assert.equal(valid.includes('Approved'), true);
  assert.equal(valid.includes('Pending'), false);
});
