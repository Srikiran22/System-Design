import Link from "./AppLink";

const LINKS = [
  { href: "/method", label: "How progress is measured" },
  { href: "/careers", label: "Jobs this leads to" },
  { href: "/health", label: "Status" },
];

export default function Footer() {
  return (
    <footer className="border-t border-line px-5 py-6 text-sm text-muted sm:px-8 lg:px-12">
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {LINKS.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="hover:text-white">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </footer>
  );
}
