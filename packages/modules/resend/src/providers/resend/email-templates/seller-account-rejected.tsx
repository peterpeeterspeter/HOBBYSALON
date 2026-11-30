interface EmailTemplateProps {
  data: {
    store_name: string
    storefront_url: string
  }
}

export const SellerAccountRejectedEmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({ data }) => {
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
        Helaas moeten we je meedelen dat je aanmelding als verkoper afgekeurd is.
      </h1>
      <p style={{ fontSize: '1.1rem', marginBottom: 16 }}>
        We waarderen de moeite die je in je aanmelding stak en danken je voor je interesse in ons platform.
        Na een zorgvuldige beoordeling hebben we echter vastgesteld dat je aanmelding niet voldoet aan onze huidige
        vereisten.
      </p>
      <p style={{ fontSize: '1.1rem', marginBottom: 24 }}>
        Heb je vragen of wil je graag meer uitleg? Aarzel dan niet om contact met ons op te nemen. We helpen je
        graag verder.
      </p>
      <div style={{ fontSize: 13, color: '#888', marginBottom: 24 }}>
        Je ontvangt deze e-mail omdat je je aanmeldde als verkoper op het {data.store_name}-platform.<br />
        Heb je vragen? Neem dan contact op met onze klantendienst.
      </div>
      <div style={{ marginTop: 32 }}>
        <div>Met vriendelijke groeten,</div>
        <div style={{ fontWeight: 600 }}>Het {data.store_name}-team</div>
        <div style={{ color: '#888', marginTop: 4 }}>{data.storefront_url}</div>
      </div>
    </div>
  )
}