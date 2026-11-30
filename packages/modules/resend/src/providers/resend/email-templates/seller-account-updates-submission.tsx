interface EmailTemplateProps {
  data: {
		user_name: string,
		store_name: string
		storefront_url: string
	}
}

export const SellerAccountSubmissionEmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({ data }) => {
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
      <h1>Hallo, {data.user_name} 👋</h1>
      <p>We zijn heel blij met je interesse om met ons samen te werken.</p>
      <p>
        Je aanmelding wordt momenteel door ons team bekeken. Je mag een antwoord verwachten binnen drie werkdagen.
        Als je inzending voldoet aan onze criteria en wordt aanvaard, ontvang je van ons een bevestigingsmail.
      </p>
      <p>
        Heb je in de tussentijd vragen of hulp nodig? Neem dan gerust contact met ons op.
      </p>
      <div style={{ marginTop: 32 }}>
        <div>Met vriendelijke groeten,</div>
        <div style={{ fontWeight: 600 }}>Het {data.store_name}-team</div>
        <div style={{ color: '#888', marginTop: 4 }}>{data.storefront_url}</div>
      </div>
    </div>
  )
}
