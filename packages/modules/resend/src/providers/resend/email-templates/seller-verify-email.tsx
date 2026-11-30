interface EmailTemplateProps {
  data: {
		user_name: string
		link: string
		store_name: string
		storefront_url: string
	}
}

export const SellerEmailVerifyEmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({ data }) => {
  return (
    <div>
      <h1>
        Hallo, {data.user_name} 👋
        <br />
        Bedankt voor je aanmelding bij {data.store_name}
      </h1>
      <p>
        Voor we je aanmelding verder kunnen verwerken, is er nog één laatste stap: bevestig je e-mailadres.
				<a href={data.link}>Klik hier</a> om je e-mailadres te bevestigen.
      </p>
      <p>Bedankt dat je voor ons koos. We zijn blij dat je erbij bent en ondersteunen je bij elke stap.</p>
      <div style={{ marginTop: 32 }}>
        <div>Met vriendelijke groeten,</div>
        <div style={{ fontWeight: 600 }}>Het {data.store_name}-team</div>
        <div style={{ color: '#888', marginTop: 4 }}>{data.storefront_url}</div>
      </div>
    </div>
  )
}
