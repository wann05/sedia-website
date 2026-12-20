export default function Card({ children, className = '', as: Tag = 'div', ...props }) {
  return (
    <Tag className={`min-w-0 rounded-3xl border border-neutral-200 bg-white ${className}`} {...props}>
      {children}
    </Tag>
  );
}
