const test = require('node:test');
const assert = require('node:assert/strict');
const Validator = require('../src/index');
const { FI_VALID, FI_INVALID } = require('./fixtures');

const validator = new Validator();


FI_VALID.forEach(number => {
    test(`isValidFI: accepts '${number}'`, () => {
        assert.equal(validator.isValidFI(number), true);
    });
});

FI_INVALID.forEach(number => {
    test(`isValidFI: rejects '${number}'`, () => {
        assert.equal(validator.isValidFI(number), false);
    });
});


test('isValidFI: throws TypeError for non-string non-number input', () => {
    assert.throws(() => validator.isValidFI({}), TypeError);
});


// ---------------------------------------------------------------------------
// HETU century separator: only the spec characters are accepted. The pipe
// character is not in the spec.
// ---------------------------------------------------------------------------

test('isValidFI: rejects pipe character as century separator', () => {
    assert.equal(validator.isValidFI('010594|9021'), false);
});
