"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const playwright_1 = require("playwright");
async function getTopHotel(city) {
    const browser = await playwright_1.chromium.launch({ headless: false });
    const page = await browser.newPage();
    await page.goto('https://www.booking.com/');
    await page.waitForLoadState();
    // Try to close signup modal if present
    try {
        await page.getByRole('button', { name: 'Dismiss sign-in info.' }).click();
    }
    catch { }
    // Accept cookies
    try {
        await page.getByTestId('accept').click();
    }
    catch { }
    // Search for city
    await page.getByPlaceholder('Where are you going?').fill(city);
    await page.keyboard.press('Enter');
    await page.waitForLoadState();
    // Filter 5 stars
    try {
        await page.getByText('5 stars').click();
    }
    catch { }
    await page.waitForTimeout(2000);
    // Sort by rating
    try {
        await page.selectOption('[name="review_score"]', 'desc');
    }
    catch { }
    await page.waitForTimeout(2000);
    // Get first hotel name
    const hotelName = await page.locator('[data-testid="title"]').first().textContent();
    await browser.close();
    return hotelName?.trim() || '';
}
async function getPrice(site, hotelName, city) {
    const browser = await playwright_1.chromium.launch({ headless: true });
    const page = await browser.newPage();
    const today = new Date();
    const checkinDate = new Date(today);
    checkinDate.setDate(today.getDate() + 1);
    const checkoutDate = new Date(checkinDate);
    checkoutDate.setDate(checkinDate.getDate() + 5);
    const checkin = checkinDate.toISOString().split('T')[0];
    const checkout = checkoutDate.toISOString().split('T')[0];
    let searchUrl = '';
    if (site === 'booking') {
        searchUrl = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotelName + ' ' + city)}&checkin=${checkin}&checkout=${checkout}&group_adults=2&group_children=1&age=1&no_rooms=1&selected_currency=INR`;
    }
    else if (site === 'agoda') {
        searchUrl = `https://www.agoda.com/search?text=${encodeURIComponent(hotelName + ' ' + city)}&checkIn=${checkin}&checkOut=${checkout}&adults=2&children=1&childages=1&rooms=1&currencyCode=INR`;
    }
    else {
        await browser.close();
        return 0;
    }
    await page.goto(searchUrl);
    await page.waitForLoadState();
    // Accept cookies
    try {
        if (site === 'booking') {
            await page.getByTestId('accept').click();
        }
        else {
            await page.getByTestId('cookie-accept-all').click();
        }
    }
    catch { }
    await page.locator(site === 'booking' ? '[data-testid="property-card"]' : '[data-selenium="hotel-item"]').first().waitFor();
    const priceText = await page.locator(site === 'booking' ? '[data-testid="price-and-discounted-price"]' : '[data-selenium="display-price"]').first().textContent();
    const match = priceText?.match(/₹\s*([\d,]+)/);
    const result = match ? parseInt(match[1].replace(/,/g, '')) : 0;
    await browser.close();
    return result;
}
async function main() {
    const city = process.argv[2] || 'Delhi';
    console.log(`Finding lowest price for 5-night stay in ${city}...`);
    const hotel = await getTopHotel(city);
    if (!hotel) {
        console.log('No hotel found');
        return;
    }
    console.log('Top hotel:', hotel);
    const price = await getPrice('booking', hotel, city);
    if (price > 0) {
        console.log(`Lowest price: ₹${price} from Booking.com`);
    }
    else {
        console.log('No price found');
    }
}
main().catch(console.error);
