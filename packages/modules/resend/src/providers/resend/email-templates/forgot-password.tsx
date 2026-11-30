interface EmailTemplateProps {
  data: {
		url: string,
		store_name: string
		storefront_url: string
	}
}

export const ForgotPasswordEmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({ data }) => {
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
      <h1>Je wachtwoord vergeten?</h1>
      <p>
        We ontvingen een aanvraag om het wachtwoord van je {data.store_name}-account opnieuw in te stellen. Klik op de knop
        hieronder om een nieuw wachtwoord te kiezen. De link is 24 uur geldig.
      </p>
      <div>
        <a href={`${data.url}`}>
          <button>Wachtwoord opnieuw instellen</button>
        </a>
      </div>
      <p>Heb je dit niet aangevraagd? Dan mag je deze e-mail negeren.</p>
      <div style={{ marginTop: 32 }}>
        <div>Met vriendelijke groeten,</div>
        <div style={{ fontWeight: 600 }}>Het {data.store_name}-team</div>
        <div style={{ color: '#888', marginTop: 4 }}>{data.storefront_url}</div>
      </div>
    </div>
  )
}
