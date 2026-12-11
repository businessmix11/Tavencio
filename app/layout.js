export const metadata = {
  title: "Tavencio | Smart Tap Card",
  description: "Tap to connect and share your socials",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, backgroundColor: "#0a0a0a" }}>{children}</body>
    </html>
  );
}
