interface EmailTemplateProps {
  data: {
    order: {
      id: string,
      display_id: number | string,
      items: any[],
      customer: {
        first_name: string,
        last_name: string,
        id: string
      },
      seller: {
        email: string,
        name: string,
        id: string
      }
    }
    store_name: string
    storefront_url: string
  }
}

export const SellerNewOrderEmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({ data }) => {
  const { order } = data;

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
        Hallo, {order.seller.name}!
        <br />
        Je hebt een nieuwe bestelling ontvangen!
      </h1>
      <p style={{ fontSize: '1.1rem', marginBottom: 24 }}>
        Bestelling <b>#{order.display_id}</b> is zojuist geplaatst door {order.customer.first_name} {order.customer.last_name}.
      </p>
      <h3 style={{ marginTop: 32, marginBottom: 12 }}>Bestelgegevens:</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 32 }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid #eee' }}>Product</th>
            <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid #eee' }}>Bedrag</th>
            <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid #eee' }}>Aantal</th>
            <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid #eee' }}>Totaal</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item: any, idx: number) => (
            <tr key={item.id || idx} style={{ borderBottom: '1px solid #f3f3f3' }}>
              <td style={{ padding: '12px 8px', verticalAlign: 'top' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {item.thumbnail && (
                    <img
                      src={item.thumbnail}
                      alt={item.product_title}
                      style={{
                        width: 48,
                        height: 48,
                        objectFit: 'cover',
                        borderRadius: 6,
                        marginRight: 12,
                        border: '1px solid #eee'
                      }}
                    />
                  )}
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.product_title}</div>
                    <div style={{ fontSize: 13, color: '#555' }}>
                      Uitvoering: {item.variant_title}
                    </div>
                  </div>
                </div>
              </td>
              <td style={{ textAlign: 'right', padding: '12px 8px', verticalAlign: 'top' }}>
                {item.unit_price} eur
              </td>
              <td style={{ textAlign: 'right', padding: '12px 8px', verticalAlign: 'top' }}>
                {item.quantity}
              </td>
              <td style={{ textAlign: 'right', padding: '12px 8px', verticalAlign: 'top' }}>
                {item.unit_price * item.quantity} eur
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ fontSize: 13, color: '#888', marginBottom: 24 }}>
        Je ontvangt deze e-mail omdat je verkoper bent op het {data.store_name}-platform.<br />
        Heb je vragen? Neem dan contact op met onze klantendienst.
      </div>
      <div style={{ marginTop: 32 }}>
        <div>Met vriendelijke groeten,</div>
        <div style={{ fontWeight: 600 }}>Het {data.store_name}-team</div>
        <div style={{ color: '#888', marginTop: 4 }}>{data.storefront_url}</div>
      </div>
    </div>
  );
};