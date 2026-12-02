import { Helmet } from 'react-helmet-async'

export default function Seo({ title, description }) {
  return (
    <Helmet>
      <title>{title} | Ferretería El 10</title>
      <meta name="description" content={description} />
    </Helmet>
  )
}
