const fs = require('fs');
const path = require('path');

/**
 * Reusable UTF-8 JSON reader utility with optional Model/POJO hydration.
 */
class JsonReader {
    /**
     * Read and parse a UTF-8 JSON file, optionally hydrating each entry with ModelClass.
     * @template T
     * @param {string} relativeOrAbsolutePath
     * @param {new (obj: any) => T} [ModelClass]
     * @returns {T[] | any}
     */
    static readJson(relativeOrAbsolutePath, ModelClass) {
        const resolvedPath = path.isAbsolute(relativeOrAbsolutePath)
            ? relativeOrAbsolutePath
            : path.resolve(process.cwd(), relativeOrAbsolutePath);

        const raw = fs.readFileSync(resolvedPath, 'utf-8').replace(/^\uFEFF/, '');
        const parsed = JSON.parse(raw);

        if (ModelClass && Array.isArray(parsed)) {
            return parsed.map((item) => new ModelClass(item));
        }
        return parsed;
    }

    /**
     * Look up a single test case record from a JSON array file by testCaseId.
     * @template T
     * @param {string} relativeOrAbsolutePath
     * @param {string} testCaseId
     * @param {new (obj: any) => T} [ModelClass]
     * @returns {T}
     */
    static getRecordByTestCaseId(relativeOrAbsolutePath, testCaseId, ModelClass) {
        const records = JsonReader.readJson(relativeOrAbsolutePath, ModelClass);
        const match = Array.isArray(records)
            ? records.find((item) => item.testCaseId === testCaseId)
            : null;
        if (!match) {
            throw new Error(`JSON testCaseId "${testCaseId}" not found in ${relativeOrAbsolutePath}`);
        }
        return match;
    }
}

module.exports = { JsonReader };
