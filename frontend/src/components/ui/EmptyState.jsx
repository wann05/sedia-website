export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="anim-fade flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 px-6 py-14 text-center">
      {Icon ? (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
          <Icon size={22} />
        </div>
      ) : null}
      <p className="text-base font-medium text-neutral-900">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-sm leading-6 text-neutral-500">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
