import { classNames } from '../../utils/classNames'

function Sidebar({ items, current, onChange }) {
  return (
    <aside className="rounded-2xl border border-brand-100 bg-white p-3 shadow-soft">
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.key}>
            <button
              onClick={() => onChange(item.key)}
              className={classNames(
                'w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition',
                current === item.key ? 'bg-brand-700 text-white' : 'text-brand-900 hover:bg-brand-50'
              )}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export default Sidebar
