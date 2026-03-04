function CategoryCard({ category, onSelect }) {
  return (
    <button
      onClick={() => onSelect(category.id)}
      className="flex min-w-40 items-center gap-3 rounded-xl border border-brand-100 bg-white px-4 py-3 text-left shadow-soft transition hover:bg-brand-50"
    >
      <img
        src={category.image || 'https://images.unsplash.com/photo-1514996937319-344454492b37?w=200'}
        alt={category.name}
        className="h-10 w-10 rounded-lg object-cover"
      />
      <span className="font-medium text-brand-900">{category.name}</span>
    </button>
  )
}

export default CategoryCard
