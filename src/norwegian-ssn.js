const { isCalendarDate } = require("./general");

const firstWeights = [3, 7, 6, 1, 8, 9, 4, 5, 2, 1];
const secondWeights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2, 1];

function remainder(digits, weights) {
    return weights.reduce((sum, weight, i) => sum + weight * digits[i], 0) % 11;
}

// https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/nytt-fodselsnummer-fra-2032/
function checkNorwegianId(input, options = {}) {
    if (typeof input !== 'string') throw new TypeError('checkNO requires a string');
    if (!options || typeof options !== 'object' || Array.isArray(options)) {
        throw new TypeError('Expected Norwegian validation options');
    }
    const { kind = 'fnr', synthetic = false, profile = 'legacy' } = options;
    if (kind !== 'fnr' && kind !== 'dnr') throw new TypeError('Choose fnr or dnr');
    if (typeof synthetic !== 'boolean') throw new TypeError('Expected a boolean synthetic flag');
    if (profile !== 'legacy' && profile !== 'transition') {
        throw new TypeError('Choose the legacy or transition profile');
    }
    if (!/^[0-9]{11}$/.test(input)) return { valid: false, reason: 'format' };

    // Decode the calendar only. The year projection is for leap days and
    // conveys no information about the holder's actual century of birth.
    const day = Number(input.slice(0, 2)) - (kind === 'dnr' ? 40 : 0);
    const month = Number(input.slice(2, 4)) - (synthetic ? 80 : 0);
    const year = 2000 + Number(input.slice(4, 6));
    if (!isCalendarDate(year, month, day)) return { valid: false, reason: 'date' };

    // Use the original encoded digits, including the actual first check digit.
    const digits = Array.from(input, Number);
    if (remainder(digits, firstWeights) > (profile === 'transition' ? 3 : 0)) {
        return { valid: false, reason: 'firstCheckDigit' };
    }
    if (remainder(digits, secondWeights) !== 0) {
        return { valid: false, reason: 'secondCheckDigit' };
    }
    return { valid: true };
}

// Keep the published subpath callable as a boolean validator.
module.exports = function noPersonalNumber(number) {
    return typeof number === 'string' && checkNorwegianId(number).valid;
};
module.exports.checkNO = checkNorwegianId;
