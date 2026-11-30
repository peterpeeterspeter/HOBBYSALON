interface EmailTemplateProps {
  data: {
    seller: {
      email: string;
      name: string;
    };
    payouts: {
      id: string;
      created_at?: Date | string | null;
      amount: number;
      currency_code: string;
      order: {
        id: string;
        display_id: number;
        created_at?: Date | string | null;
      };
    }[];
    store_name: string;
    storefront_url: string;
  };
}

function formatOrderDate(value: Date | string | null | undefined): string {
  // Notification data may have crossed a JSON boundary. Unknown is not epoch.
  const date = typeof value === "string" ? new Date(value) : value;
  return date instanceof Date && Number.isFinite(date.getTime())
    ? date.toISOString()
    : "—";
}

export const SellerPayoutSummaryEmailTemplate: React.FC<
  Readonly<EmailTemplateProps>
> = ({ data }) => {
  const { seller, payouts } = data;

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
      <h1 style={{ fontSize: "2rem", marginBottom: 8 }}>
        Hallo, {seller.name}!
        <br />
        Er zijn nieuwe uitbetalingen naar je Stripe-account verstuurd!
      </h1>
      <h3 style={{ marginTop: 32, marginBottom: 12 }}>Overzicht van uitbetalingen:</h3>
      <table
        style={{ width: "100%", borderCollapse: "collapse", marginBottom: 32 }}
      >
        <thead>
          <tr>
            <th
              style={{
                textAlign: "left",
                padding: "8px",
                borderBottom: "1px solid #eee",
              }}
            >
              Order
            </th>
            <th
              style={{
                textAlign: "right",
                padding: "8px",
                borderBottom: "1px solid #eee",
              }}
            >
              Bedrag
            </th>
            <th
              style={{
                textAlign: "right",
                padding: "8px",
                borderBottom: "1px solid #eee",
              }}
            >
              Datum
            </th>
          </tr>
        </thead>
        <tbody>
          {payouts.map((payout, idx) => (
            <tr key={idx} style={{ borderBottom: "1px solid #f3f3f3" }}>
              <td style={{ padding: "12px 8px", verticalAlign: "top" }}>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <div style={{ fontWeight: 600 }}>
                    Bestelling #{payout.order.display_id}
                  </div>
                </div>
              </td>
              <td
                style={{
                  textAlign: "right",
                  padding: "12px 8px",
                  verticalAlign: "top",
                }}
              >
                {payout.amount} {payout.currency_code}
              </td>
              <td
                style={{
                  textAlign: "right",
                  padding: "12px 8px",
                  verticalAlign: "top",
                }}
              >
                {formatOrderDate(payout.order.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ fontSize: 13, color: "#888", marginBottom: 24 }}>
        Je ontvangt deze e-mail omdat je verkoper bent op het {data.store_name}
        -platform.
        <br />
        Heb je vragen? Neem dan contact op met onze klantendienst.
      </div>
      <div style={{ marginTop: 32 }}>
        <div>Met vriendelijke groeten,</div>
        <div style={{ fontWeight: 600 }}>Het {data.store_name}-team</div>
        <div style={{ color: "#888", marginTop: 4 }}>{data.storefront_url}</div>
      </div>
    </div>
  );
};
