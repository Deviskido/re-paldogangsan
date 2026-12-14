import Link from 'next/link';

export default function CategoryTag({ category }: { category: string }) {
  return (
    <Link
      href={'/category/' + encodeURIComponent(category)}
      className="rounded-full border bg-[var(--wash)] px-3 py-1 text-sm font-medium hover:border-[var(--pine)]"
    >
      {category}
    </Link>
  );
}
