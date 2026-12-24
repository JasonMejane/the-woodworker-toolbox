import { render, screen, fireEvent, within } from '@testing-library/svelte'
import { describe, it, expect, beforeEach } from 'vitest'
import { createTranslator } from '../../lib/i18n.js'
import ShoppingList from './ShoppingList.svelte'

const t = createTranslator('en')
const button = (name, scope = screen) => scope.getByRole('button', { name })
const press = (name, scope) => fireEvent.click(button(name, scope))
const rows = () => screen.queryAllByRole('listitem')
const field = (scope, label) => within(scope).getByLabelText(label)
const type = (scope, label, value) => fireEvent.input(field(scope, label), { target: { value } })
const addForm = () => button(t('tools.common.list.add')).closest('form')
const stored = () => JSON.parse(localStorage.getItem('twwt-shoplist'))
const total = () => screen.getByText(t('tools.shopList.cost'), { exact: false })
const taxed = () => screen.queryByText(t('tools.shopList.costWithTaxes'), { exact: false })

function mount({ currency = 'CAD', taxes = { isActivated: false, value: 0 }, translate = t } = {}) {
  return render(ShoppingList, { props: { t: translate, settings: { currency, taxes } } })
}

async function addPurchase(name, price, qty) {
  await type(addForm(), 'Item', name)
  await type(addForm(), 'Price', price)
  await type(addForm(), 'Qty', qty)
  await press(t('tools.common.list.add'))
}

describe('ShoppingList', () => {
  beforeEach(() => localStorage.clear())

  it('totals added, edited and checked rows, and keeps them after a remount', async () => {
    const { unmount } = mount()
    expect(total()).toHaveTextContent('$0.00')
    await addPurchase('glue', '5', '2')
    await addPurchase('wax', '600', '')
    expect(total()).toHaveTextContent('$610.00')
    await type(rows()[0], 'Qty', '0')
    expect(total()).toHaveTextContent('$600.00')
    await type(rows()[0], 'Qty', '3')
    await press(/^Check row/, within(rows()[0]))
    expect(total()).toHaveTextContent('$615.00')
    expect(stored()[0]).toEqual({ name: 'glue', price: 5, qty: 3, checked: true })
    unmount()
    mount()
    expect(screen.getByRole('heading', { name: t('tools.shopList.checked') })).toBeInTheDocument()
    expect(field(rows()[1], 'Item')).toHaveValue('glue')
    expect(total()).toHaveTextContent('$615.00')
  })

  it('shows the total with taxes only when activated', async () => {
    const { unmount } = mount()
    await addPurchase('glue', '100', '1')
    expect(taxed()).not.toBeInTheDocument()
    unmount()
    mount({ taxes: { isActivated: true, value: 15 } })
    expect(total()).toHaveTextContent('$100.00')
    expect(taxed()).toHaveTextContent('$115.00')
  })

  it('uses the currency of the settings', () => {
    mount({ currency: 'EUR' })
    expect(total()).toHaveTextContent('€0.00')
  })

  it('puts a space before the colon in French only', () => {
    const { unmount } = mount()
    expect(total().textContent).toBe('Total cost: $0.00')
    unmount()
    mount({ translate: createTranslator('fr') })
    expect(screen.getByText(/Prix total/).textContent).toBe('Prix total\u00a0: $0.00')
  })

  it('clears and restores, saving both', async () => {
    mount()
    await addPurchase('glue', '5', '2')
    await press(t('tools.common.buttons.clear'))
    expect(stored()).toEqual([])
    expect(total()).toHaveTextContent('$0.00')
    await press(t('tools.common.list.restoreAll'))
    expect(stored()).toHaveLength(1)
    expect(total()).toHaveTextContent('$10.00')
  })

  it('updates the total when a row is deleted and restored', async () => {
    mount()
    await addPurchase('glue', '5', '2')
    await press(/^Delete row/)
    expect(total()).toHaveTextContent('$0.00')
    await press(t('tools.common.list.restore'))
    expect(total()).toHaveTextContent('$10.00')
  })
})
