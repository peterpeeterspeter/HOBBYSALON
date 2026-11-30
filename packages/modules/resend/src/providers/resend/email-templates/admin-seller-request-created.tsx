interface EmailTemplateProps {
  data: {
    request_address: string,
    seller_name: string
    store_name: string
    storefront_url: string
  }
}

export const AdminSellerRequestCreatedEmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({ data }) => {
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
        Hallo, <span role="img" aria-label="zwaai">👋</span>
      </h1>
      <p style={{ fontSize: '1.1rem', marginBottom: 16 }}>
        {data.seller_name} wil lid worden van het platform. Bekijk de aanvraag en keur ze goed in het beheerpaneel.
      </p>

      <div>
        <a href={data.request_address}>
          <button>Aanvraag bekijken</button>
        </a>
      </div>
      <div style={{ marginTop: 32 }}>
        <div>Met vriendelijke groeten,</div>
        <div style={{ fontWeight: 600 }}>Het {data.store_name}-team</div>
        <div style={{ color: '#888', marginTop: 4 }}>{data.storefront_url}</div>
      </div>
    </div>
  )
}