const { testSwedishDate, testLuhn } = require("./general");

/**
 * Helper function to validate a Swedish personal number.
 * @param {string} number - The personal number to validate.
 */
function svPersonalNumber(number) {
    return (
        // Length must be 10 or 12 digits
        (number.length === 10 || number.length === 12) &&
        // Birth numbers are allocated from 001 through 999.
        number.slice(-4, -1) !== '000' &&
        // Validate the date of birth
        testSwedishDate(number) &&
        // Validate the check digit (Luhn algorithm)
        testLuhn(number)
    )
}

module.exports = svPersonalNumber;
