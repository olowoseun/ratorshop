import { expect, test } from '@playwright/test'

// Uses the sample catalogue (backend/data/products.ts): 12 products in Electronics, Books,
// Home & Kitchen and Sports. The smoke tests rename the iPhone, so these checks avoid its name.

const productNames = (page) => page.getByTestId('product-name')
const sidebar = (page) => page.getByRole('complementary', { name: 'Product filters' })
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** A filter option by name; its label also shows a count, e.g. 'Books (2)' */
const filter = (page, label) =>
  sidebar(page).getByLabel(new RegExp(`^${escapeRegex(label)} \\(\\d+\\)$`))

/**
 * Ticks a filter. The URL update that ticks it runs as a React transition, so click and then
 * wait, rather than check() (which expects the box to change at once).
 */
async function tick(page, label) {
  await filter(page, label).click()
  await expect(filter(page, label)).toBeChecked()
}

test('shopper filters by category and brand, and the URL keeps the filters', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('12 products')).toBeVisible()

  // Every option shows how many products choosing it would give
  await expect(sidebar(page).getByLabel('Books (2)', { exact: true })).toBeVisible()
  await expect(sidebar(page).getByLabel('Apple (2)', { exact: true })).toBeVisible()

  await tick(page, 'Home & Kitchen')
  await expect(page).toHaveURL(/\?category=Home\+%26\+Kitchen$/)
  await expect(page.getByText('2 products')).toBeVisible()

  // Brands now count kitchen products only, and brands with none can't be chosen; other
  // categories keep their counts, since ticking one adds to the list
  await expect(sidebar(page).getByLabel('Hearthline (2)', { exact: true })).toBeEnabled()
  await expect(sidebar(page).getByLabel('Apple (0)', { exact: true })).toBeDisabled()
  await expect(sidebar(page).getByLabel('Books (2)', { exact: true })).toBeEnabled()
  await expect(sidebar(page).getByLabel('In stock only (1)', { exact: true })).toBeVisible()
  await expect(productNames(page)).toHaveText(['Cast Iron Skillet 26cm', 'Pour-Over Coffee Set'])

  await tick(page, 'Books')
  await tick(page, 'Harbor Books')
  await expect(page).toHaveURL(/category=Home\+%26\+Kitchen&category=Books&brand=Harbor\+Books/)
  await expect(productNames(page)).toHaveText(['Field Guide to Garden Birds'])

  // A reload, or a shared link, shows the same list with the same boxes ticked
  await page.reload()
  await expect(productNames(page)).toHaveText(['Field Guide to Garden Birds'])
  await expect(filter(page, 'Books')).toBeChecked()
  await expect(filter(page, 'Harbor Books')).toBeChecked()

  // Back undoes the last filter
  await page.goBack()
  await expect(productNames(page)).toHaveCount(4)
  await expect(filter(page, 'Harbor Books')).not.toBeChecked()

  await sidebar(page).getByRole('button', { name: 'Clear all' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText('12 products')).toBeVisible()
})

test('shopper filters by price, rating and stock, and sorts', async ({ page }) => {
  await page.goto('/?category=Books&category=Home+%26+Kitchen&category=Sports')
  await expect(page.getByText('6 products')).toBeVisible()

  await sidebar(page).getByLabel('Minimum price').fill('20')
  await sidebar(page).getByLabel('Maximum price').fill('40')
  await sidebar(page).getByRole('button', { name: 'Apply price' }).click()
  await expect(page).toHaveURL(/minPrice=20&maxPrice=40/)
  await expect(productNames(page)).toHaveText([
    'The Pragmatic Weekend Coder',
    'Pour-Over Coffee Set',
    'Non-Slip Yoga Mat 6mm',
  ])

  await page.getByLabel('Sort by').selectOption({ label: 'Price: low to high' })
  await expect(page).toHaveURL(/sort=price_asc/)
  await expect(productNames(page)).toHaveText([
    'Non-Slip Yoga Mat 6mm',
    'Pour-Over Coffee Set',
    'The Pragmatic Weekend Coder',
  ])

  // Click the label like a shopper would
  await sidebar(page).getByText('In stock only').click()
  await expect(filter(page, 'In stock only')).toBeChecked()
  await expect(productNames(page)).toHaveText([
    'Non-Slip Yoga Mat 6mm',
    'The Pragmatic Weekend Coder',
  ])

  const fourStars = sidebar(page).getByRole('radio', { name: /^4 stars and up \(\d+\)$/ })
  await fourStars.click()
  await expect(fourStars).toBeChecked()
  await expect(productNames(page)).toHaveText(['The Pragmatic Weekend Coder'])

  // A price range the other way round is caught before it reaches the list
  await sidebar(page).getByLabel('Minimum price').fill('50')
  await sidebar(page).getByLabel('Maximum price').fill('10')
  await sidebar(page).getByRole('button', { name: 'Apply price' }).click()
  await expect(sidebar(page).getByText('must not be more than the maximum')).toBeVisible()
  await expect(page).toHaveURL(/minPrice=20&maxPrice=40/)

  // Nothing matches: the page says so and offers to clear the filters (keeping the sort)
  await page.goto('/?category=Sports&minPrice=500')
  await expect(page.getByText('No products match these filters.')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText('12 products')).toBeVisible()
})

test('pagination and search keep the filters; old search links still work', async ({ page }) => {
  await page.goto('/?sort=price_desc')
  await expect(productNames(page)).toHaveCount(10)
  await page.getByRole('navigation', { name: 'Pagination' }).getByRole('link', { name: '2', exact: true }).click()
  await expect(page).toHaveURL(/\?sort=price_desc&page=2$/)
  await expect(productNames(page)).toHaveText([
    'Non-Slip Yoga Mat 6mm',
    'Field Guide to Garden Birds',
  ])

  await page.getByLabel('Search products').fill('coffee')
  await page.getByRole('button', { name: 'Search' }).click()
  await expect(page).toHaveURL(/\?keyword=coffee&sort=price_desc$/)
  await expect(page.getByRole('heading', { name: 'Results for “coffee”' })).toBeVisible()
  await expect(productNames(page)).toHaveText(['Pour-Over Coffee Set'])

  await page.goto('/search/skillet')
  await expect(page).toHaveURL(/\/\?keyword=skillet$/)
  await expect(productNames(page)).toHaveText(['Cast Iron Skillet 26cm'])
})

test('on a phone the filters open from a button', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const filtersButton = page.getByRole('button', { name: /^Filters/ })
  await expect(filter(page, 'Books')).toBeHidden()

  // The filters open in a sheet over the page, which hides the page from screen readers
  // (and from getByRole) until it closes
  await filtersButton.click()
  await tick(page, 'Books')
  await page.keyboard.press('Escape')
  await expect(filter(page, 'Books')).toBeHidden()
  await expect(productNames(page)).toHaveCount(2)
  await expect(filtersButton).toHaveText('Filters (1)')
})

test('the layout buttons switch between a list, 3 and 4 columns, and are remembered', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  // The page keeps its heading for screen readers, without showing it
  await expect(page.getByRole('heading', { name: 'Products', level: 1 })).toHaveClass(/sr-only/)

  const layout = page.getByRole('radiogroup', { name: 'Product layout' })
  const option = (name) => layout.getByRole('radio', { name })
  await expect(option('4 columns')).toHaveAttribute('aria-checked', 'true')

  for (const name of ['List view', '3 columns', '4 columns', 'List view']) {
    await option(name).click()
    await expect(option(name)).toHaveAttribute('aria-checked', 'true')
    await expect(productNames(page)).toHaveCount(10)
  }

  // Clicking the chosen button again keeps it chosen
  await option('List view').click()
  await expect(option('List view')).toHaveAttribute('aria-checked', 'true')

  await page.reload()
  await expect(option('List view')).toHaveAttribute('aria-checked', 'true')
})
