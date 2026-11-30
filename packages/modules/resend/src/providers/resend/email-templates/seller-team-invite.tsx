interface EmailTemplateProps {
  data: {
    user_name: string;
    store_name: string;
    host: string;
    id: string;
    email: string;
    marketplace_name: string;
    storefront_url: string;
  };
}

export const SellerTeamInviteEmailTemplate: React.FC<
  Readonly<EmailTemplateProps>
> = ({ data }) => {
  return (
    <div
      style={{
        maxWidth: 600,
        margin: "0 auto",
        fontFamily: "Arial, sans-serif",
        color: "#222",
        background: "#fff",
        padding: 24,
        borderRadius: 10,
      }}
    >
      <h1 style={{ fontSize: "2rem", marginBottom: "8px" }}>
        {data.user_name} heeft je uitgenodigd om lid te worden van het team bij {data.store_name}.
      </h1>
      <p style={{ fontSize: "1.1rem", marginBottom: "16px" }}>
        Om lid te worden van het team bij <b>{data.store_name}</b>, accepteer je
        de uitnodiging.
        <br />
        Je inloggegevens (e-mail): <b>{data.email}</b>
      </p>
      <div style={{ marginBottom: 24 }}>
        <a
          href={`${data.host}`}
          style={{
            display: "inline-block",
            padding: "10px 24px",
            background: "#222",
            color: "#fff",
            borderRadius: 6,
            textDecoration: "none",
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          Uitnodiging accepteren
        </a>
        <div style={{ fontSize: 13, color: "#555", marginTop: 8 }}>
          Werkt de knop niet? Gebruik dan deze link: <br />
          <span style={{ color: "#0070f3" }}>{`${data.host}`}</span>
        </div>
      </div>
      <div style={{ fontSize: 13, color: "#888", marginBottom: 24 }}>
        Je ontvangt deze e-mail omdat je uitgenodigd bent om lid te worden van een
        team op het {data.marketplace_name}-platform.
        <br />
        Heb je vragen? Neem dan contact op met onze klantendienst.
      </div>
      <div style={{ marginTop: 32 }}>
        <div>Met vriendelijke groeten,</div>
        <div style={{ fontWeight: 600 }}>Het {data.marketplace_name}-team</div>
        <div style={{ color: "#888", marginTop: 4 }}>{data.storefront_url}</div>
      </div>
    </div>
  );
};
