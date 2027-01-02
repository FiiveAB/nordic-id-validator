const test = require('node:test');
const assert = require('node:assert/strict');
const Validator = require('../src/index');
const { DK_VALID, DK_INVALID } = require('./fixtures');

const validator = new Validator();


DK_VALID.forEach(number => {
    test(`isValidDK: accepts '${number}'`, () => {
        assert.equal(validator.isValidDK(number), true);
    });
});

DK_INVALID.forEach(number => {
    test(`isValidDK: rejects '${number}'`, () => {
        assert.equal(validator.isValidDK(number), false);
    });
});


test('isValidDK: throws TypeError for non-string non-number input', () => {
    assert.throws(() => validator.isValidDK({}), TypeError);
});


// ---------------------------------------------------------------------------
// Separator handling: only one hyphen, on the documented position
// (between birth date and serial).
// ---------------------------------------------------------------------------

test('isValidDK: rejects input with hyphens at unexpected positions', () => {
    assert.equal(validator.isValidDK('03-0594-9031'), false);
});


// ---------------------------------------------------------------------------
// A valid CPR date and serial do not require a mod-11 checksum.
test('isValidDK: accepts the documented format without enforcing mod-11', () => {
    assert.equal(validator.isValidDK('0105949020'), true);
});


// ---------------------------------------------------------------------------
// Numeric input is fragile because most DK numbers start with a leading zero
// (DDMMYY). 105949021 (9 digits) is rejected by length; if we ever pad to
// expected length, this test will fail and force a deliberate decision.
// ---------------------------------------------------------------------------

test('isValidDK: numeric input that lost a leading zero is rejected', () => {
    assert.equal(validator.isValidDK(105949021), false);
});
