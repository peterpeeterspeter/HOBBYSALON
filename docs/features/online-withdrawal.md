# Online herroepingsfunctie (withdrawal function)

Status: in uitvoering — PR `feat/online-withdrawal-function`

## Waarom

De Kopersvoorwaarden (§4) en de Verkopersovereenkomst verwijzen naar een
**online herroepingsfunctie**. EU/BE-consumentenrecht vereist bij een online
gesloten overeenkomst een functie waarmee de koper de herroeping kan
verklaren, plus een **onmiddellijke bevestiging met inhoud, datum en tijd**.

Tot nu toe was er alleen `OrderHelp` — een mailto-formulier dat expliciet zegt
geen terugbetaling te doen. Dat is geen herroepingsfunctie.

## Mechanisme

De herroeping is een **order return request** in de bestaande
`@mercurjs/requests`-module. Dat hergebruikt het volledige, geteste pad:

1. Koper klikt **"Herroepen"** op de bestelpagina → vult een reden/nota in.
2. Storefront-serveractie verifieert eigendom (Supabase-sessie + e-mailmatch,
   dezelfde poort als de bestelpagina hier al gebruikt).
3. Serveractie roept de backend aan om een return request aan te maken,
   met `customer_id` van de koper.
4. Bevestigingsscherm toont **inhoud, datum en tijd** van de verklaring.
5. De return request verschijnt in het **vendor-panel** (`/requests`) waar de
   verkoper hem beoordeelt → de "signaal"-stap.

## Backend-contract

`CreateOrderReturnRequestDTO` (bestaand):

```ts
{
  order_id: string
  shipping_option_id?: string
  line_items: { line_item_id: string; quantity: number; reason_id?: string }[]
  customer_id: string
  customer_note: string
}
```

Beperkingen uit `validateOrderReturnRequestStep`:

- `line_items[].line_item_id` moet een bestaand `order.items[].id` zijn.
- **Maximaal één return request per order** — een tweede poging faalt met
  "Order return request already exists". De UI moet dit afvangen (knop
  verbergen of een bestaande aanvraag tonen).

## Authenticatie

De storefront authenticeert naar de backend **altijd als admin**
(`MEDUSA_ADMIN_API_TOKEN`); er is geen Medusa-klantsessie. Daarom:

- Bestaande `POST /store/return-request` vereist `cookie_auth` (klant) → niet
  bruikbaar vanuit de storefront.
- **Nieuw**: `POST /admin/return-request` — admin-geauthenticeerd endpoint dat
  dezelfde `createOrderReturnRequestWorkflow` aanroept. Het vertrouwt op de
  serveractie voor eigendomsverificatie; de admin-token is server-side.

## Signaal naar de verkoper

`createOrderReturnRequestWorkflow` emit al een `orderReturnRequestCreated`
hook, maar er luistert nog niets. Nieuwe subscriber stuurt een
`seller_feed`-notificatie, analoog aan `notification-seller-new-order.ts`.

## Te verifiëren na merge

- `medusa plugin:build` voor `packages/modules/requests` (vereist volledige
  monorepo-install; niet in de agent-omgeving).
- End-to-end: koper herroept → aanvraag zichtbaar in vendor-panel
  `/requests` → verkoper zet status.