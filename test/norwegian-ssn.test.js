const test = require('node:test');
const assert = require('node:assert/strict');
const Validator = require('../src/index');
const { NO_VALID, NO_INVALID } = require('./fixtures');

const validator = new Validator();

test('existing subpath imports still return booleans', () => {
    const validate = require('../src/norwegian-ssn');
    const { testNorwegianDate } = require('../src/general');
    assert.equal(validate('20036914712'), false);
    assert.equal(validate('20036914700'), true);
    assert.equal(testNorwegianDate('29020073150'), true);
    assert.equal(testNorwegianDate('29020105729'), false);
});


NO_VALID.forEach(number => {
    test(`isValidNO: accepts '${number}'`, () => {
        assert.equal(validator.isValidNO(number), true);
    });
});

NO_INVALID.forEach(number => {
    test(`isValidNO: rejects '${number}'`, () => {
        assert.equal(validator.isValidNO(number), false);
    });
});


test('isValidNO: throws TypeError for non-string non-number input', () => {
    assert.throws(() => validator.isValidNO({}), TypeError);
});
