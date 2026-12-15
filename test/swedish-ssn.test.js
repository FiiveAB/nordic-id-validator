const test = require('node:test');
const assert = require('node:assert/strict');
const Validator = require('../src/index');
const { SE_VALID, SE_INVALID } = require('./fixtures');

const validator = new Validator();


// ---------------------------------------------------------------------------
// Happy paths
// ---------------------------------------------------------------------------

SE_VALID.forEach(number => {
    test(`isValidSE: accepts '${number}'`, () => {
        assert.equal(validator.isValidSE(number), true);
    });
});

SE_INVALID.forEach(number => {
    test(`isValidSE: rejects '${number}'`, () => {
        assert.equal(validator.isValidSE(number), false);
    });
});


// ---------------------------------------------------------------------------
// Input types
// ---------------------------------------------------------------------------

test('isValidSE: accepts numeric input', () => {
    assert.equal(validator.isValidSE(8303239514), true);
});

test('isValidSE: numeric and string input give the same result', () => {
    assert.equal(
        validator.isValidSE(8303239514),
        validator.isValidSE('8303239514')
    );
});

test('isValidSE: throws TypeError for non-string non-number input', () => {
    assert.throws(() => validator.isValidSE({}), {
        name: 'TypeError',
        message: 'Expected a string or number, got object',
    });
});


// ---------------------------------------------------------------------------
// Century resolution: a 10-digit SSN must resolve YY to the most recent
// sensible century, e.g. '850323' -> 1985, not 2085.
// ---------------------------------------------------------------------------

test('isValidSE: 10-digit SSN for person born in 1985 is valid', () => {
    assert.equal(validator.isValidSE('850323-3432'), true);
});


// ---------------------------------------------------------------------------
// Separator handling: only one hyphen, on the documented position
// (between birth date and serial). Stray hyphens are malformed input.
// ---------------------------------------------------------------------------

test('isValidSE: rejects input with stray hyphen in the middle', () => {
    assert.equal(validator.isValidSE('200-60528-5733'), false);
});

test('isValidSE: rejects input with hyphens at unexpected positions', () => {
    assert.equal(validator.isValidSE('2006-0528-5733'), false);
});
