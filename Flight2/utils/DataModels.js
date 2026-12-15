/**
 * Data Model / POJO classes matching all scenario CSV and JSON datasets.
 */

class FlightSearchData {
    constructor(data = {}) {
        this.scenarioId = data.scenarioId ?? 'scenario1';
        this.testCaseId = data.testCaseId ?? '';
        this.type = data.type ?? '';
        this.tripType = data.tripType ?? '';
        this.originCity = data.originCity ?? '';
        this.originCode = data.originCode ?? '';
        this.destinationCity = data.destinationCity ?? '';
        this.destinationCode = data.destinationCode ?? '';
        this.departureDate = data.departureDate ?? '';
        this.returnDate = data.returnDate ?? '';
        this.adults = data.adults !== undefined && data.adults !== '' ? Number(data.adults) : 1;
        this.cabinClass = data.cabinClass ?? 'Economy';
        this.expectedResult = data.expectedResult ?? '';
        this.expectedErrorMessage = data.expectedErrorMessage ?? '';
    }
}

class GroupBookingData {
    constructor(data = {}) {
        this.scenarioId = data.scenarioId ?? 'scenario2';
        this.testCaseId = data.testCaseId ?? '';
        this.type = data.type ?? '';
        this.action = data.action ?? '';
        this.url = data.url ?? '';
        this.tripType = data.tripType ?? 'One Way';
        this.origin = data.origin ?? '';
        this.destination = data.destination ?? '';
        this.passengers = data.passengers !== undefined ? String(data.passengers) : '';
        this.email = data.email ?? '';
        this.phone = data.phone ?? '';
        this.notes = data.notes ?? '';
        this.expectedResult = data.expectedResult ?? '';
        this.expectedErrorMessage = data.expectedErrorMessage ?? '';
    }
}

class GroupBooking02Data {
    constructor(data = {}) {
        this.scenarioId = data.scenarioId ?? 'scenario3';
        this.testCaseId = data.testCaseId ?? '';
        this.type = data.type ?? '';
        this.tripType = data.tripType ?? 'One Way';
        this.originCity = data.originCity ?? '';
        this.originCode = data.originCode ?? '';
        this.destinationCity = data.destinationCity ?? '';
        this.destinationCode = data.destinationCode ?? '';
        this.departureDate = data.departureDate ?? '';
        this.returnDate = data.returnDate ?? '';
        this.adults = data.adults !== undefined && data.adults !== '' ? Number(data.adults) : 9;
        this.cabinClass = data.cabinClass ?? 'Economy';
        this.expectedResult = data.expectedResult ?? '';
        this.expectedErrorMessage = data.expectedErrorMessage ?? '';
    }
}

class PlanData {
    constructor(data = {}) {
        this.scenarioId = data.scenarioId ?? 'scenario4';
        this.testCaseId = data.testCaseId ?? '';
        this.type = data.type ?? '';
        this.mode = data.mode ?? '';
        this.originQuery = data.originQuery ?? '';
        this.originCity = data.originCity ?? '';
        this.originCountry = data.originCountry ?? 'INDIA';
        this.travelMonth = data.travelMonth ?? '';
        this.popularChip = data.popularChip ?? '';
        this.budgetMin = data.budgetMin !== undefined && data.budgetMin !== '' ? Number(data.budgetMin) : 0;
        this.budgetMax = data.budgetMax !== undefined && data.budgetMax !== '' ? Number(data.budgetMax) : 6;
        this.timeMin = data.timeMin !== undefined && data.timeMin !== '' ? Number(data.timeMin) : 0;
        this.timeMax = data.timeMax !== undefined && data.timeMax !== '' ? Number(data.timeMax) : 12;
        this.weatherChip = data.weatherChip ?? '';
        this.categoryChip = data.categoryChip ?? '';
        this.expectedResult = data.expectedResult ?? '';
        this.expectedErrorMessage = data.expectedErrorMessage ?? '';
    }
}

class PlanTripData {
    constructor(data = {}) {
        this.scenarioId = data.scenarioId ?? 'scenario5';
        this.testCaseId = data.testCaseId ?? '';
        this.type = data.type ?? '';
        this.mode = data.mode ?? '';
        this.originQuery = data.originQuery ?? '';
        this.originCity = data.originCity ?? '';
        this.originCountry = data.originCountry ?? 'INDIA';
        this.travelMonth = data.travelMonth ?? '';
        this.expectedResult = data.expectedResult ?? '';
        this.expectedErrorMessage = data.expectedErrorMessage ?? '';
    }
}

class OffersData {
    constructor(data = {}) {
        this.scenarioId = data.scenarioId ?? 'scenario6';
        this.testCaseId = data.testCaseId ?? '';
        this.type = data.type ?? '';
        this.mode = data.mode ?? '';
        this.categoryTab = data.categoryTab ?? '';
        this.journeyType = data.journeyType ?? '';
        this.bankName = data.bankName ?? '';
        this.expectedUrlPart = data.expectedUrlPart ?? '';
        this.expectedBadge = data.expectedBadge ?? '';
        this.expectedKeyword = data.expectedKeyword ?? '';
        this.expectedErrorMessage = data.expectedErrorMessage ?? '';
    }
}

module.exports = {
    FlightSearchData,
    GroupBookingData,
    GroupBooking02Data,
    PlanData,
    PlanTripData,
    OffersData,
};
