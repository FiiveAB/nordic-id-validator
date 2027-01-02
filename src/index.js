const svPersonalNumber = require("./swedish-ssn");
const dkPersonalNumber = require("./danish-ssn");
const noPersonalNumber = require("./norwegian-ssn");
const fiPersonalNumber = require("./finnish-ssn");


/**
 * Class for validating Nordic personal identification numbers.
 * @class Validator
 */
class Validator {

    /**
     * Returns whether the input is a valid personal ID or not.
     * @param {string|number} input - The personal number to validate.
     * @param {string} countryCode - The country code to validate against.
     * @returns {boolean}
     * @throws {Error} If the country code is unknown.
     * @throws {TypeError} If the input type is unsupported.
     */
    isValid(input, countryCode) {
        switch (countryCode) {
            case 'SE': return this.isValidSE(input);
            case 'NO': return this.isValidNO(input);
            case 'DK': return this.isValidDK(input);
            case 'FI': return this.isValidFI(input);
            default:
                throw new Error('Invalid country code. Valid country codes are: SE, NO, DK, FI');
        }
    }

    isValidSE(input) {
        const raw = coerceToString(input).trim();
        if (!/^(?:\d{2})?\d{6}-?\d{4}$/.test(raw)) return false;
        return svPersonalNumber(raw.replace('-', ''));
    }

    isValidNO(input) {
        return noPersonalNumber(coerceToString(input).trim());
    }

    checkNO(input, options) {
        return noPersonalNumber.checkNO(input, options);
    }

    isValidDK(input) {
        const raw = coerceToString(input).trim();
        if (!/^\d{6}-?\d{4}$/.test(raw)) return false;
        return dkPersonalNumber(raw.replace('-', ''));
    }

    isValidFI(input) {
        const raw = coerceToString(input).trim();
        return fiPersonalNumber(raw);
    }
}


/**
 * Coerce string|number input to string. Throws TypeError for other types.
 */
function coerceToString(input) {
    if (typeof input === 'string') return input;
    if (typeof input === 'number') return String(input);
    throw new TypeError(`Expected a string or number, got ${typeof input}`);
}


module.exports = Validator;
