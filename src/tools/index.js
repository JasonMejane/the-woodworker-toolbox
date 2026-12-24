import BoardFoot from './board-foot/BoardFoot.svelte'
import Calculator from './calc/Calculator.svelte'
import Converter from './converter/Converter.svelte'
import CutList from './cut-list/CutList.svelte'
import Leveler from './leveler/Leveler.svelte'
import NotePad from './note-pad/NotePad.svelte'
import ShoppingList from './shopping-list/ShoppingList.svelte'
import Spacing from './spacing/Spacing.svelte'
import TapDrillChart from './tap-drill-chart/TapDrillChart.svelte'
import Triangle from './triangle/Triangle.svelte'

export const tools = [
  { key: 'board-foot', component: BoardFoot },
  { key: 'calc', component: Calculator },
  { key: 'converter', component: Converter },
  { key: 'cut-list', component: CutList },
  { key: 'leveler', component: Leveler },
  { key: 'note-pad', component: NotePad },
  { key: 'shopping-list', component: ShoppingList },
  { key: 'spacing', component: Spacing },
  { key: 'tap-drill-chart', component: TapDrillChart },
  { key: 'triangle', component: Triangle },
]
