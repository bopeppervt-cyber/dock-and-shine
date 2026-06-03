export default function PageHeader({ title, subtitle }) {
  return (
    <div className="bg-ocean-800 text-white px-4 pt-12 pb-5">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {subtitle && <p className="text-ocean-300 text-sm mt-0.5">{subtitle}</p>}
    </div>
  )
}
