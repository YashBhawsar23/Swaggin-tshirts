import { Helmet } from 'react-helmet-async';

const Meta = ({
  title = 'SWAGGIN — Wear Your Vibe | Indian Streetwear',
  description = 'Swaggin is an independent Indian streetwear label launching Drop 001: heavyweight oversized T-shirts engineered for everyday urban style.',
  canonicalPath = '',
  ogImage = '',
  ogType = 'website',
  structuredData = null,
}) => {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const canonicalUrl = canonicalPath ? `${origin}${canonicalPath}` : origin;
  const fullOgImage = ogImage
    ? ogImage.startsWith('http')
      ? ogImage
      : `${origin}${ogImage}`
    : '';

  return (
    <Helmet>
      <title>{title}</title>
      <meta name='description' content={description} />
      <link rel='canonical' href={canonicalUrl} />
      <meta property='og:title' content={title} />
      <meta property='og:description' content={description} />
      <meta property='og:type' content={ogType} />
      <meta property='og:url' content={canonicalUrl} />
      {fullOgImage && <meta property='og:image' content={fullOgImage} />}
      <meta name='twitter:card' content='summary_large_image' />
      <meta name='twitter:title' content={title} />
      <meta name='twitter:description' content={description} />
      {structuredData && (
        <script type='application/ld+json'>
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
};

export default Meta;
