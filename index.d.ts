/**
 * Type definitions for nordic-id-validator.
 */

/**
 * Validator for Nordic personal identification numbers.
 *
 * Supports Sweden, Norway, Denmark, and Finland with format, date, and
 * checksum validation (where applicable).
 */
declare class Validator {
    /**
     * Validate an input against the given country code.
     *
     * @param input       The personal number to validate.
     * @param countryCode One of `SE`, `NO`, `DK`, `FI`.
     * @returns `true` if the input is a valid personal number for the country.
     * @throws  {Error}     If the country code is unknown.
     * @throws  {TypeError} If the input is neither a string nor a number.
     */
    isValid(input: Validator.ValidatorInput, countryCode: Validator.CountryCode): boolean;

    /**
     * Validate a Swedish personnummer (10 or 12 digits, optional `-` separator).
     * @throws {TypeError} If the input is neither a string nor a number.
     */
    isValidSE(input: Validator.ValidatorInput): boolean;

    /**
     * Validate a Norwegian fødselsnummer (11 digits, no separator).
     * @throws {TypeError} If the input is neither a string nor a number.
     */
    isValidNO(input: Validator.ValidatorInput): boolean;

    /** Strict, offline check. Expects the exact string, without trimming. */
    checkNO(input: string, options?: Validator.NorwegianOptions): Validator.NorwegianResult;

    /**
     * Validate a Danish CPR-nummer (10 digits, optional `-` separator).
     * Note: the mod-11 checksum was phased out in 2007 and is not validated.
     * @throws {TypeError} If the input is neither a string nor a number.
     */
    isValidDK(input: Validator.ValidatorInput): boolean;

    /**
     * Validate a Finnish HETU (11 characters including century marker).
     * @throws {TypeError} If the input is neither a string nor a number.
     */
    isValidFI(input: Validator.ValidatorInput): boolean;
}

declare namespace Validator {
    type CountryCode = 'SE' | 'NO' | 'DK' | 'FI';

    type ValidatorInput = string | number;

    interface NorwegianOptions {
        /** Default: legacy. Transition also accepts the new 2032 series. */
        profile?: 'legacy' | 'transition';
        /** Default: ordinary fødselsnummer. D-numbers require 'dnr'. */
        kind?: 'fnr' | 'dnr';
        /** Require Skatteetaten test months (81–92). Default: false. */
        synthetic?: boolean;
    }

    type NorwegianResult =
        | { valid: true }
        | { valid: false; reason: 'format' | 'date' | 'firstCheckDigit' | 'secondCheckDigit' };
}

export = Validator;
