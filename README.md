# Hotel Booking Scraper

This is a web scraper that finds the lowest listing price for a 5-night stay for two adults and one infant (age < 2 years) at the highest-rated 5-star hotel in a given city.

## Requirements

- Node.js
- TypeScript
- Playwright

## Installation

1. Clone the repository.
2. Run `npm install`.

## Usage

1. Build the project: `npm run build`
2. Run the scraper: `npm start [city]`

For example: `npm start Paris`

If no city is provided, it defaults to 'Delhi'.

The scraper will output the lowest price found from Booking.com and Agoda.com for the top-rated 5-star hotel in the specified city.

## Notes

- The scraper uses Booking.com to determine the highest-rated 5-star hotel.
- Prices are retrieved from Booking.com.
- Dates used: Dynamic (check-in tomorrow, check-out 5 nights later).
- Currency: INR.
- For infant: age 1 year.
- Disable any ad blockers before running, as they may interfere with scraping.