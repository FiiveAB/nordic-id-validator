# Changelog

## 2.1.0

- Add `checkNO` for Norwegian fødselsnummer and D-numbers. Choose legacy or transition rules, and explicitly opt into synthetic test numbers. Failures identify the failed check without echoing the input.
- Keep `isValidNO` and `isValid(input, 'NO')` on legacy rules for ordinary fødselsnummer. Applications can test both profiles in the same process.
- Reject misplaced or repeated separators and the reserved Swedish birth number 000. Require digits in Danish CPR serials. Use the Finnish century marker for leap days.
- Check calendar dates independently of local time zone changes. Existing boolean methods and the Norwegian boolean subpath remain available.
