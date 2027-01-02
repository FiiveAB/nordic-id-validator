# nordic-id-validator

[![npm version](https://img.shields.io/npm/v/nordic-id-validator.svg)](https://www.npmjs.com/package/nordic-id-validator)
[![license](https://img.shields.io/npm/l/nordic-id-validator.svg)](./LICENSE)
[![node](https://img.shields.io/node/v/nordic-id-validator.svg)](https://nodejs.org)

Lightweight, zero-dependency validator for Nordic personal identification numbers (SSN / personnummer / fødselsnummer / CPR / HETU).

Supports **Sweden**, **Norway**, **Denmark**, and **Finland** with format and date validation, plus checksum checks where applicable. Version 2.1 adds [Norway's 2032 transition](#prepare-for-norways-2032-transition) without changing the default Norwegian profile.

## Installation

```bash
npm install nordic-id-validator
```

## Quick start

```js
const Validator = require('nordic-id-validator');
const validator = new Validator();

validator.isValid('860101-3496', 'SE'); // true
validator.isValid('21103426631', 'NO'); // true
```

## Usage

### Generic API

Use `isValid(input, countryCode)` when the country is dynamic:

```js
validator.isValid('860101-3496', 'SE'); // true
validator.isValid('0105949021',  'DK'); // true
validator.isValid('010594Y9021', 'FI'); // true
```

### Country-specific API

Use the country-specific methods when the country is known up front:

```js
validator.isValidSE('860101-3496');  // Sweden
validator.isValidNO('21103426631');  // Norway
validator.isValidDK('0105949021');   // Denmark
validator.isValidFI('010594Y9021');  // Finland
```

## API

| Method                          | Returns   | Description                                   |
| ------------------------------- | --------- | --------------------------------------------- |
| `isValid(input, countryCode)`   | `boolean` | Validates against the given country code.     |
| `isValidSE(input)`              | `boolean` | Validates a Swedish personnummer.             |
| `isValidNO(input)`              | `boolean` | Validates a Norwegian fødselsnummer.          |
| `checkNO(input, options?)`      | `NorwegianResult` | Strict check with an explicit profile and failure reason. |
| `isValidDK(input)`              | `boolean` | Validates a Danish CPR-nummer.                |
| `isValidFI(input)`              | `boolean` | Validates a Finnish HETU.                     |

**Supported country codes:** `SE`, `NO`, `DK`, `FI`.

The boolean methods accept strings or numbers and trim surrounding whitespace. Prefer strings to preserve leading zeroes. The strict `checkNO` method requires a string.

### Prepare for Norway's 2032 transition

`isValidNO` and `isValid(input, 'NO')` keep today's rules for ordinary fødselsnummer.
Use `checkNO` to test a migration without changing the clock or enabling test data in production.
It requires exactly 11 ASCII digits, including leading zeroes. It returns a result without echoing the input.

```js
// Public example from Skatteetaten.
validator.checkNO('30108299939');
// { valid: false, reason: 'firstCheckDigit' }
validator.checkNO('30108299939', { profile: 'transition' });
// { valid: true }

// Explicit test mode for a synthetic D-number
validator.checkNO('41819077906', {
    profile: 'transition', kind: 'dnr', synthetic: true
}); // { valid: true }
```

- `profile` defaults to `'legacy'`. `'transition'` accepts current and new series. It allows first remainders 0–3 and still requires the second remainder to be zero. Select the profile by system capability. The encoded year cannot indicate which rules applied at issuance.
- `kind` defaults to `'fnr'`. Use `'dnr'` for a D-number with 40 added to the day.
- `synthetic` defaults to `false`. Setting it to `true` requires a test month with 80 added. Both checksums use the digits as supplied.
- A failed result has one `reason` in check order — `format`, `date`, `firstCheckDigit` or `secondCheckDigit`. Invalid option values or non-string inputs throw a `TypeError`.

The [official rules](https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/nytt-fodselsnummer-fra-2032/) cover structure only. A passing result cannot establish identity, registration, gender or an actual date of birth.
To test both profiles offline, install [norwegian-id-fixtures](https://www.npmjs.com/package/norwegian-id-fixtures) as a development dependency.

```js
const { runCases } = require('norwegian-id-fixtures');
for (const profile of ['legacy', 'transition']) {
    const report = runCases(profile, (value, context) =>
        validator.checkNO(value, { ...context, profile }).valid
    );
    if (!report.ok) throw new Error(JSON.stringify(report));
}
```

### Accepted formats

| Country | Length     | Example          | Separator                              |
| ------- | ---------- | ---------------- | -------------------------------------- |
| SE      | 10 digits  | `860101-3496`    | Optional `-` between date and serial.  |
| SE      | 12 digits  | `19860101-3496`  | Optional `-` between date and serial.  |
| NO      | 11 digits  | `21103426631`    | None.                                  |
| DK      | 10 digits  | `030594-9031`    | Optional `-` between date and serial.  |
| FI      | 11 chars   | `010594Y9021`    | Century marker is part of the format.  |

### Validation rules per country

- **Sweden** — length, date, [birth number 001–999](https://www.skatteverket.se/privat/folkbokforing/attvarafolkbokford/folkbokforingenshistoria.4.18e1b10334ebe8bc80003006.html) and Luhn check digit.
- **Norway** — length, encoded calendar date and both mod-11 check digits.
- **Denmark** — length and date of birth. The mod-11 checksum was phased out in 2007 and is **not** validated.
- **Finland** — HETU format, calendar date using the [century marker](https://valtioneuvosto.fi/-/10623/henkilotunnusten-riittavyys-varmistetaan-uusilla-valimerkeilla) and check character (modulo 31).

## Error handling

`isValid` throws on unknown country codes:

```js
try {
    validator.isValid('860101-3496', 'XX');
} catch (error) {
    console.error(error.message);
    // -> "Invalid country code. Valid country codes are: SE, NO, DK, FI"
}
```

The boolean methods throw a `TypeError` if the input is neither a string nor a number:

```js
validator.isValidSE({}); // throws TypeError
```

For malformed strings, the boolean methods return `false`. `checkNO` returns `{ valid: false, reason }`.

## Contributing

Issues and pull requests are welcome. Please include test cases for any new validation rules or bug fixes.

```bash
npm install
npm test
npm run lint
```

## License

[MIT](./LICENSE) — A project by [Fiive](https://www.fiive.se).
