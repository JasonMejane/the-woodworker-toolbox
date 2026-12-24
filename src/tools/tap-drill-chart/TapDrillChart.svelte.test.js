import { render, screen, fireEvent } from '@testing-library/svelte'
import { describe, it, expect } from 'vitest'
import { createTranslator } from '../../lib/i18n.js'
import { tapDrillChart } from './tapDrillChart.js'
import TapDrillChart from './TapDrillChart.svelte'

const t = createTranslator('en')
const renderChart = (unitSystem) => render(TapDrillChart, { props: { t, settings: { unitSystem } } })
const button = (system) => screen.getByRole('button', { name: t(`tools.units.${system}.name`) })
const rows = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => [...row.cells].map((cell) => cell.textContent))

describe('tapDrillChart', () => {
  it('has every row, with the corrected one', () => {
    expect(tapDrillChart.imperial).toHaveLength(27)
    expect(tapDrillChart.metric).toHaveLength(16)
    expect(tapDrillChart.imperial).toContainEqual(['#12 - 24', '11/64" (16)'])
  })
})

describe('TapDrillChart', () => {
  it('preselects the unit system and has real headers', () => {
    renderChart('imperial')
    expect(button('imperial')).toHaveAttribute('aria-pressed', 'true')
    expect(button('metric')).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual([
      t('tools.tapDrillChart.tapSize'),
      t('tools.tapDrillChart.drillSize'),
    ])
    expect(screen.getByRole('rowheader', { name: '#0 - 80' })).toBeInTheDocument()
    expect(rows()).toHaveLength(27)
    expect(rows()[0]).toEqual(['#0 - 80', '3/64"'])
    expect(rows().at(-1)).toEqual(['3/4" - 16', '11/16"'])
  })

  it('switches between the charts', async () => {
    renderChart('metric')
    expect(button('metric')).toHaveAttribute('aria-pressed', 'true')
    expect(rows()).toHaveLength(16)
    expect(rows()[0]).toEqual(['M1.6 x .35', '1.25 mm (55)'])
    expect(rows().at(-1)).toEqual(['M36 x 4', '32 mm (1-1/4")'])
    await fireEvent.click(button('imperial'))
    expect(button('imperial')).toHaveAttribute('aria-pressed', 'true')
    expect(rows()).toHaveLength(27)
  })
})
