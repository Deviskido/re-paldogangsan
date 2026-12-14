import Link from 'next/link';

export default function CategoryTag({ category }: { category: string }) {
  return (
    <Link
      href={'/category/' + encodeURIComponent(category)}
      className="rounded-full bg-gray-100 px-3 py-1 text-sm hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700"
    >
      {category}
    </Link>
  );
}
