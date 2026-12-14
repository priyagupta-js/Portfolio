// Root layout: fonts, page metadata, theme (dark/light) and shared providers.
import "@fontsource-variable/bricolage-grotesque"; // headings (--font-display)
import "@fontsource-variable/figtree"; // body text (--font-body)
import "./globals.css";
import { SITE } from "@/data/site";
import { UIProvider } from "@/components/providers/UIProvider";

export const metadata = {
  title: SITE.title,
  description: SITE.description,
};

// Runs before the page paints, so a visitor who chose "light" never sees a
// flash of the dark theme. Default is dark, as in the prototype.
const themeScript = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the script above may change data-theme before React loads.
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <UIProvider>{children}</UIProvider>
      </body>
    </html>
  );
}
