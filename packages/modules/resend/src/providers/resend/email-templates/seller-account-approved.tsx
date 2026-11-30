interface EmailTemplateProps {
  data: {
    user_name: string
    store_name: string
    storefront_url: string
  }
}

export const SellerAccountApprovedEmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({ data }) => {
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
        Hallo, {data.user_name} <span role="img" aria-label="zwaai">👋</span>
        <br />
        <span style={{ fontSize: '1.5rem', fontWeight: 600 }}>Je account is goedgekeurd!</span>
      </h1>
      <p style={{ fontSize: '1.1rem', marginBottom: 16 }}>
        We laten je graag weten dat je aanvraag goedgekeurd is! Dat betekent dat je account nu actief is op
        het {data.store_name}-platform.
      </p>
      <p style={{ fontSize: '1.1rem', marginBottom: 24 }}>
        Bedankt dat je voor ons koos. We kijken uit naar jouw succes en staan je bij elke stap graag bij.
      </p>
      <div style={{ fontSize: 13, color: '#888', marginBottom: 24 }}>
        Je ontvangt deze e-mail omdat je je registreerde als verkoper op het {data.store_name}-platform.<br />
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