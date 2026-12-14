import "./globals.css";

export const metadata = {
  title: "Priya Gupta | Portfolio",
  description: "Full-Stack AI Engineer and freelance web developer.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
