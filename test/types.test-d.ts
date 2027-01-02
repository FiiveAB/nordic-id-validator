/**
 * Type-level tests. Compiled with `tsc --noEmit` to verify the public types
 * in index.d.ts. No runtime assertions here.
 */

import Validator = require('../index');

const validator = new Validator();
const options: Validator.NorwegianOptions = { profile: 'transition', kind: 'dnr', synthetic: true };
const checked = validator.checkNO('41819077906', options);
if (!checked.valid) {
    const reason: 'format' | 'date' | 'firstCheckDigit' | 'secondCheckDigit' = checked.reason;
    void reason;
}
// @ts-expect-error strict input preserves leading zeroes
validator.checkNO(123);
// @ts-expect-error no automatic cutover
validator.checkNO('30108299939', { profile: 'auto' });
// @ts-expect-error no implicit synthetic mode
validator.checkNO('30908299902', { synthetic: 'yes' });

// Methods return boolean
const a: boolean = validator.isValid('860101-3496', 'SE');
const b: boolean = validator.isValidSE('860101-3496');
const c: boolean = validator.isValidNO('21103426631');
const d: boolean = validator.isValidDK('0105949021');
const e: boolean = validator.isValidFI('010594Y9021');

// Number input is accepted
const f: boolean = validator.isValidSE(8303239514);

// Country code is constrained
validator.isValid('860101-3496', 'SE');
validator.isValid('860101-3496', 'NO');
validator.isValid('860101-3496', 'DK');
validator.isValid('860101-3496', 'FI');

// @ts-expect-error — unknown country code
validator.isValid('860101-3496', 'XX');

// @ts-expect-error — input must be string or number
validator.isValidSE({});

// @ts-expect-error — input must be string or number
validator.isValidSE(null);

// Suppress "declared but never read" warnings for the boolean assignments
void [a, b, c, d, e, f];

// Helper types are reachable through the class namespace
const country: Validator.CountryCode = 'SE';
const input: Validator.ValidatorInput = 8303239514;
validator.isValid(input, country);
