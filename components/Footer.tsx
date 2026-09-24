export default function Footer() {
  return (
    <footer className="border-t border-zinc-800">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-400">
          Manhill. Engineer and designer, black canvas with lime signal.
        </p>
        <div className="flex gap-5 text-sm">
          <a href="https://github.com" className="text-zinc-300 hover:text-white">
            GitHub
          </a>
          <a href="#contact" className="text-zinc-300 hover:text-white">
            Contact
          </a>
          <a href="#top" className="text-zinc-300 hover:text-white">
            Top
          </a>
        </div>
      </div>
    </footer>
  );
}
