//src/pages/_app.jsx

import Providers from "@/components/Providers";

export default function MyApp({ Component, pageProps }) {
  return (
    <Providers>
      <Component {...pageProps} />
    </Providers>
  );
}