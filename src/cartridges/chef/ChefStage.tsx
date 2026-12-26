import { Database, Layers } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { ChefMachineState, ChefStackItem } from './interpreter';

interface ChefStageProps {
  state: ChefMachineState;
  output: string;
}

function itemBadge(item: ChefStackItem, active = false) {
  return (
    <span
      className={cn(
        'border px-1 text-[8px]',
        active
          ? 'border-panel text-panel'
          : item.liquid
            ? 'border-blueprint text-blueprint'
            : 'border-ochre text-ochre',
      )}
    >
      {item.liquid ? 'L' : 'D'}
    </span>
  );
}

function dishText(items: ChefStackItem[]): string {
  return items
    .map((item) => (item.liquid ? `${item.value}` : String.fromCharCode(item.value)))
    .join('');
}

export function ChefStage({ state }: ChefStageProps) {
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-[10px] text-ink-soft">
          {state.lastAction ? `Last step: ${state.lastAction.label}` : 'Kitchen idle'}
        </span>
        {state.lastAction && (
          <p className="min-w-0 flex-1 truncate text-[13px] min-[1700px]:text-[15px] text-ink-soft">
            {state.lastAction.detail}
          </p>
        )}
        <span className="text-[12px] min-[1700px]:text-[14px] text-ink-faint">serves {state.serves || '?'}</span>
      </div>

      <section className="border border-line bg-panel p-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Ingredient jars</span>
          <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {state.ingredients.length} stocked
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {state.ingredients.map((ingredient) => (
            <div
              key={ingredient.name}
              className="min-w-[84px] border border-line bg-paper px-2 py-1.5"
            >
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] min-[1700px]:text-[14px] font-medium text-ink">{ingredient.name}</span>
                <span className="ml-auto border border-line px-1 text-[8px] text-ink-faint">
                  {ingredient.measure === 'liquid' ? 'L' : 'D'}
                </span>
              </div>
              <div className="mt-0.5 font-mono text-[11px] min-[1700px]:text-[13px] text-ink-soft">
                {ingredient.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid min-h-0 flex-1 gap-2.5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <section className="flex min-h-[200px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Mixing bowls</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
              {state.bowls.length} active
            </span>
          </div>

          <div className="mt-2 grid min-h-0 flex-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {state.bowls.length === 0 ? (
              <div className="col-span-full flex items-center justify-center border border-dashed border-line px-4 py-8 text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                No mixing bowls in use yet.
              </div>
            ) : (
              state.bowls.map((bowl) => (
                <div key={bowl.number} className="flex min-h-[140px] flex-col border border-line bg-paper p-2">
                  <div className="flex items-center justify-between border-b border-line pb-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
                    <span>bowl {bowl.number}</span>
                    <span>{bowl.items.length} items</span>
                  </div>
                  <div className="mt-1 flex min-h-0 flex-1 flex-col justify-end gap-1 overflow-y-auto">
                    {bowl.items.length === 0 ? (
                      <div className="m-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">empty</div>
                    ) : (
                      [...bowl.items].reverse().map((item, index) => (
                        <div
                          key={`${index}-${item.value}`}
                          className={cn(
                            'flex items-center justify-between border px-1.5 py-1 font-mono text-[11px] min-[1700px]:text-[13px]',
                            index === 0
                              ? 'border-signal bg-signal text-panel'
                              : 'border-line bg-panel text-ink-soft',
                          )}
                        >
                          <span>{item.value}</span>
                          {itemBadge(item, index === 0)}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="flex min-h-[180px] flex-col border border-line bg-panel p-2.5">
          <div className="flex items-center gap-2">
            <Database className="h-3.5 w-3.5 text-ink-faint" />
            <span className="text-[13px] min-[1700px]:text-[15px] font-medium text-ink">Baking dishes</span>
            <span className="ml-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">{state.dishes.length}</span>
          </div>

          <div className="mt-2 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
            {state.dishes.length === 0 ? (
              <div className="flex h-full items-center justify-center border border-dashed border-line px-3 text-center text-[13px] min-[1700px]:text-[15px] text-ink-faint">
                Poured values appear here before baking.
              </div>
            ) : (
              state.dishes.map((dish) => (
                <div key={dish.number} className="border border-line bg-paper p-2">
                  <div className="flex items-center justify-between border-b border-line pb-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
                    <span>dish {dish.number}</span>
                    <span>{dish.items.length} items</span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {dish.items.map((item, index) => (
                      <span
                        key={`${index}-${item.value}`}
                        className={cn(
                          'border px-1.5 py-0.5 font-mono text-[10px]',
                          item.liquid
                            ? 'border-blueprint text-blueprint'
                            : 'border-ochre text-ochre',
                        )}
                      >
                        {item.value}
                      </span>
                    ))}
                  </div>
                  <div className="mt-1.5 truncate border-t border-line pt-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft">
                    bakes: <span className="font-mono">{dishText(dish.items)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
