import { Helmet } from 'react-helmet-async';
import { useEffect, useState } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
}

export function SEO({ 
  title = 'Anistream - Premium Live TV', 
  description = 'Anistream - Premium IPTV streaming experience with intelligent browser playback. Optimized for Android TV and big screens.', 
  keywords = 'IPTV, streaming, live TV, channels, Anistream, Android TV, smart TV',
  image = '/pwa-512x512.png',
  url: initialUrl,
  type = 'website'
}: SEOProps) {
  const [url, setUrl] = useState(initialUrl || '');

  useEffect(() => {
    if (!initialUrl && typeof window !== 'undefined') {
      setUrl(window.location.href);
    }
  }, [initialUrl]);

  const siteTitle = title.includes('Anistream') ? title : `${title} | Anistream`;

  return (
    <Helmet>
      {/* Standard metadata */}
      <title>{siteTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={siteTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      {url && <meta property="og:url" content={url} />}

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={siteTitle} />
      <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={image} />
        <link rel="icon" type="image/svg+xml" href="/logo.svg" />
        <link rel="shortcut icon" href="/logo.svg" />
        <link rel="apple-touch-icon" href="/logo.svg" />

        {/* Canonical Link */}
      {url && <link rel="canonical" href={url} />}
    </Helmet>
  );
}
