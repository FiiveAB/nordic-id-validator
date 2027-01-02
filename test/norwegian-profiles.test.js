const test = require('node:test');
const assert = require('node:assert/strict');
const Validator = require('../src');
const validator = new Validator();

// Public examples from Skatteetaten and synthetic boundary cases from
// norwegian-id-fixtures 0.1.0. No registry access or time-dependent cutover.
const rows = [
    // input, kind, synthetic, legacy, transition
    ['30108299939', 'fnr', false, false, true],
    ['30908299902', 'fnr', true, false, true],
    ['20036914700', 'fnr', false, true, true],
    ['03851598730', 'fnr', true, true, true],
    ['20036914712', 'fnr', false, false, false],
    ['29020073150', 'fnr', false, true, true],
    ['29020105729', 'fnr', false, false, false],
    ['55102499947', 'dnr', false, false, true],
    ['41819077906', 'dnr', true, false, true],
    ['41819077302', 'dnr', true, true, true],
    ['30908200256', 'fnr', true, true, true],
    ['30908200264', 'fnr', true, false, true],
    ['30908200272', 'fnr', true, false, true],
    ['30908200280', 'fnr', true, false, true],
    ['30908200299', 'fnr', true, false, false],
    ['69820000013', 'dnr', true, true, true],
    ['69820100034', 'dnr', true, false, false],
    ['30921100066', 'fnr', true, true, true],
];

test('checkNO selects the rule explicitly and keeps encoded digits for both checks', () => {
    for (const [index, [value, kind, synthetic, legacy, transition]] of rows.entries()) {
        for (const [profile, expected] of Object.entries({ legacy, transition })) {
            const result = validator.checkNO(value, { profile, kind, synthetic });
            assert.equal(result.valid, expected, profile + ' row ' + index);
            if (expected) assert.deepEqual(result, { valid: true });
        }
    }
});

test('legacy API retains its input handling and never opts into extra modes', () => {
    assert.equal(validator.isValidNO(' 20036914700 '), true);
    assert.equal(validator.isValidNO(20036914700), true);
    for (const value of ['30108299939', '55102499947', '03851598730', '41819077302']) {
        assert.equal(validator.isValid(value, 'NO'), false);
        assert.equal(validator.checkNO(value).valid, false);
    }
    assert.equal(validator.checkNO('20036914700', { kind: 'dnr' }).valid, false);
    assert.equal(validator.checkNO('20036914700', { synthetic: true }).valid, false);
    assert.equal(validator.checkNO('55102499947', { profile: 'transition' }).valid, false);
});

test('diagnostics distinguish format, date and each check digit without returning the input', () => {
    const options = { profile: 'transition', synthetic: true };
    for (const value of ['03851598730 ', '03851598730\n', '０3851598730', '038515-98730', '3851598730']) {
        assert.deepEqual(validator.checkNO(value, options), { valid: false, reason: 'format' });
    }
    for (const [value, reason] of [
        ['30908200299', 'firstCheckDigit'],
        ['30908200266', 'secondCheckDigit'],
        ['21803210036', 'date'],
    ]) {
        assert.deepEqual(validator.checkNO(value, options), { valid: false, reason });
    }
});

test('invalid configuration and non-string strict inputs throw', () => {
    for (const options of [null, false, [], { profile: 'auto' }, { kind: 'both' }, { synthetic: 'false' }]) {
        assert.throws(() => validator.checkNO('20036914700', options), TypeError);
    }
    assert.throws(() => validator.checkNO(20036914700), TypeError);
});
