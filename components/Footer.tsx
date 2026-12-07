export default function Footer() {
  return (
    <footer className="px-5 py-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        {/* TODO: sesuaikan nama unit pengelola */}
        <p>© {new Date().getFullYear()} Pengelola Asrama Telkom University</p>
        <a href="#beranda" className="hover:text-ink">
          Kembali ke atas ↑
        </a>
      </div>
    </footer>
  );
}
