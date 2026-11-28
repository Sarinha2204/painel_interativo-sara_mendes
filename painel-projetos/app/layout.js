import "./globals.css";

export const metadata = {
  title: "Painel de Gestão de Projetos",
  description: "Projetos Integradores do curso de ADS",
};

export default function LayoutRaiz({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}