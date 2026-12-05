import { expect, test } from '@playwright/test'
import { SEED_PASSWORD } from '../playwright.config.js'

async function signIn(page, email) {
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password').fill(SEED_PASSWORD)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

test('shopper can browse, add to cart and place an order', async ({ page }) => {
  await page.goto('/')
  // The product grid, not the carousel above it, which may show the same product
  await page.getByTestId('product-name').filter({ hasText: 'Airpods Wireless Bluetooth Headphones' }).click()
  await expect(page).toHaveURL(/\/products\//)

  await page.getByRole('button', { name: 'Add to Cart' }).click()
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible()
  await expect(page.getByRole('heading', { name: /Subtotal \(1\) items/ })).toBeVisible()

  await page.getByRole('button', { name: 'Proceed to checkout' }).click()
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
  await signIn(page, 'user1@example.com')

  await expect(page.getByRole('heading', { name: 'Shipping' })).toBeVisible()
  await page.getByLabel('Address').fill('1 Main St')
  await page.getByLabel('City').fill('Lagos')
  await page.getByLabel('Postal code').fill('100001')
  await page.getByLabel('Country').fill('Nigeria')
  await page.getByRole('button', { name: 'Continue' }).click()

  await expect(page.getByRole('heading', { name: 'Payment method' })).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()

  // 89.99 items + 50.00 shipping + 4.50 tax
  await expect(page.getByText('$144.49')).toBeVisible()
  const cartLink = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Cart/ })
  await expect(cartLink).toHaveAccessibleName(/1 item/)
  await page.getByRole('button', { name: 'Place order' }).click()

  await expect(page).toHaveURL(/\/orders\/[a-f0-9]{24}$/)
  await expect(page.getByRole('heading', { name: /^Order [a-f0-9]{24}$/ })).toBeVisible()
  await expect(page.getByText('Not paid')).toBeVisible()

  // The ordered items leave the cart, also after a reload (the saved cart is cleared too)
  await expect(cartLink).toHaveAccessibleName('Cart')
  await page.reload()
  await expect(page.getByText('Not paid')).toBeVisible()
  await expect(cartLink).toHaveAccessibleName('Cart')
})

test('admin can edit a product', async ({ page }) => {
  await page.goto('/signin')
  await signIn(page, 'admin@example.com')
  await expect(page.getByRole('link', { name: 'Admin', exact: true })).toBeVisible()

  // The admin list is newest first, 10 per page: the iPhone, one of the first sample products,
  // is on page 2 of 12
  await page.goto('/admin/products/2')
  const row = page.getByRole('row', { name: /iPhone 11 Pro 256GB Memory/ })
  await row.getByRole('link', { name: /^Edit / }).click()

  await expect(page.getByRole('heading', { name: 'Edit product' })).toBeVisible()
  await expect(page.getByLabel('Name')).toHaveValue('iPhone 11 Pro 256GB Memory')
  await page.getByLabel('Name').fill('iPhone 11 Pro (edited)')
  await page.getByRole('button', { name: 'Update' }).click()

  await expect(page).toHaveURL(/\/admin\/products$/)
  // Saving goes back to page 1; editing doesn't change the order (newest created first)
  await page.goto('/admin/products/2')
  // exact: the actions cell's name includes "Edit iPhone 11 Pro (edited)"
  await expect(page.getByRole('cell', { name: 'iPhone 11 Pro (edited)', exact: true })).toBeVisible()
})

test('admin can open a user from the user list', async ({ page }) => {
  // Regression: leaving the user list crashed the app because its effect returned a promise
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))

  await page.goto('/signin')
  await signIn(page, 'admin@example.com')
  await expect(page.getByRole('link', { name: 'Admin', exact: true })).toBeVisible()

  await page.goto('/admin/users')
  const row = page.getByRole('row', { name: /user1@example\.com/ })
  await row.getByRole('link', { name: /^Edit / }).click()

  await expect(page).toHaveURL(/\/admin\/users\/[a-f0-9]{24}\/edit$/)
  await expect(page.getByRole('heading', { name: 'Edit user' })).toBeVisible()
  await expect(page.getByLabel('Email address')).toHaveValue('user1@example.com')
  expect(errors).toEqual([])
})

test('signing out empties the cart, also after a reload', async ({ page }) => {
  await page.goto('/signin')
  await signIn(page, 'user1@example.com')
  await expect(page.getByRole('button', { name: 'Demo User One' })).toBeVisible()

  await page.goto('/')
  await page.getByTestId('product-name').filter({ hasText: 'Airpods Wireless Bluetooth Headphones' }).click()
  await page.getByRole('button', { name: 'Add to Cart' }).click()
  const cartLink = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Cart/ })
  await expect(cartLink).toHaveAccessibleName(/1 item/)
  // Leave /cart/:id, which adds its product to the cart each time it loads
  await page.goto('/')
  await expect(cartLink).toHaveAccessibleName(/1 item/)

  await page.getByRole('button', { name: 'Demo User One' }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(cartLink).toHaveAccessibleName('Cart')

  // The saved cart went too, so the next person on this browser doesn't get it back
  await page.reload()
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  await expect(cartLink).toHaveAccessibleName('Cart')
})
