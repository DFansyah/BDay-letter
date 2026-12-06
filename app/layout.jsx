import "./globals.css";

export const metadata = {
    title: "Birthday Game - HM Edition",
    description: "Game ucapan ulang tahun interaktif bertema Harvest Moon",
};

export default function RootLayout({ children }) {
    return (
        <html lang="id">
            <body>{children}</body>
        </html>
    );
}
