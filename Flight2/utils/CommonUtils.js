const fs = require('fs');
const path = require('path');

class CommonUtils {
    /**
     * Load and parse a JSON file relative to TestData.
     * @param {string} fileName
     * @returns {any}
     */
    static loadTestData(fileName) {
        const filePath = path.resolve(process.cwd(), 'TestData', fileName);
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    }

    /**
     * Load and parse a CSV file relative to TestData into an array of row objects.
     * @param {string} fileName
     * @returns {Record<string, string>[]}
     */
    static loadCsvData(fileName) {
        const filePath = path.resolve(process.cwd(), 'TestData', fileName);
        const lines = fs
            .readFileSync(filePath, 'utf-8')
            .split(/\r?\n/)
            .filter(line => line.trim().length > 0);
        if (lines.length < 2) return [];
        const headers = lines[0].split(',').map(h => h.trim());
        return lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.trim());
            const row = {};
            headers.forEach((header, idx) => {
                row[header] = values[idx] ?? '';
            });
            return row;
        });
    }

    /**
     * Format an input date string (e.g. "20-Dec-2026") to the react-calendar aria-label format.
     * @param {string} dateStr
     * @returns {string}
     */
    static formatCalendarAriaLabel(dateStr) {
        return new Date(`${dateStr} UTC`).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC',
        });
    }
}

module.exports = { CommonUtils };
