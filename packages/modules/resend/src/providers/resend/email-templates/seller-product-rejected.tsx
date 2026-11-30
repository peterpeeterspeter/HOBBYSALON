interface EmailTemplateProps {
  data: {
    product_title: string
    store_name: string
    storefront_url: string
  }
}

export const SellerProductRejectedEmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({ data }) => {
  return (
    <div style={{
      maxWidth: 600,
      margin: '0 auto',
      fontFamily: 'Arial, sans-serif',
      color: '#222',
      background: '#fff',
      padding: 24,
      borderRadius: 10
    }}>
      <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>
        Hallo <span role="img" aria-label="zwaai">👋</span>
      </h1>
      <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>
        We vinden het jammer je te moeten melden dat je product {data.product_title} is afgekeurd.
      </h1>
      <div style={{ marginTop: 32 }}>
        <div>Met vriendelijke groeten,</div>
        <div style={{ fontWeight: 600 }}>Het {data.store_name}-team</div>
        <div style={{ color: '#888', marginTop: 4 }}>{data.storefront_url}</div>
      </div>
    </div>
  )
}